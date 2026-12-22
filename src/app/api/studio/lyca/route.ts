import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { callConfiguredAi, isAiConfigured } from '@/lib/ai/provider';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';
import { sanitizePlainText } from '@/lib/security/validation';

const chatSchema = z.object({
  conversationId: z.string().uuid().optional().nullable(),
  message: z.string().min(2).max(4000),
  language: z.string().min(2).max(40).default('English'),
  contextSnippet: z.string().max(4000).optional(),
});

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  const aiStatus = isAiConfigured();
  if (!supabase) {
    return NextResponse.json({ conversations: [], aiStatus });
  }

  const { data } = await supabase
    .from('ai_conversations')
    .select('id, title, language, messages, updated_at')
    .eq('user_id', ctx.userId)
    .order('updated_at', { ascending: false })
    .limit(15);

  return NextResponse.json({ conversations: data ?? [], aiStatus });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'studio:lyca'), 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded. Please pause briefly.' }, { status: 429 });
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = chatSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please enter a valid question for Lyca.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const userMessage = sanitizePlainText(parsed.data.message, 4000);
  const language = sanitizePlainText(parsed.data.language, 40);
  const contextSnippet = parsed.data.contextSnippet
    ? sanitizePlainText(parsed.data.contextSnippet, 4000)
    : '';

  let existingMessages: { role: 'user' | 'assistant'; content: string; createdAt: string }[] = [];
  if (parsed.data.conversationId) {
    const { data: conv } = await supabase
      .from('ai_conversations')
      .select('messages')
      .eq('id', parsed.data.conversationId)
      .eq('user_id', ctx.userId)
      .maybeSingle();
    if (conv && Array.isArray(conv.messages)) {
      existingMessages = conv.messages as typeof existingMessages;
    }
  }

  const systemPrompt = [
    'You are Lyca, LYCANOR’s friendly and encouraging AI Study Assistant.',
    `Respond in ${language}.`,
    'Pedagogical rules:',
    '1. Explain concepts clearly using structured steps and concrete examples.',
    '2. When helping with assignments or coding errors, guide the learner toward understanding and fixing the root cause rather than simply handing over a copy-paste final assignment solution.',
    '3. Suggest follow-up practice exercises and next topics when helpful.',
    '4. Never fabricate external URLs or guarantee employment.',
  ].join(' ');

  const historyText = existingMessages
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Learner' : 'Lyca'}: ${m.content}`)
    .join('\n');

  const prompt = [
    contextSnippet ? `Learner study context:\n${contextSnippet}\n` : '',
    historyText ? `Recent conversation:\n${historyText}\n` : '',
    `Learner question: ${userMessage}`,
  ]
    .filter(Boolean)
    .join('\n');

  const aiRes = await callConfiguredAi({
    userId: ctx.userId,
    feature: 'lyca',
    systemPrompt,
    userPrompt: prompt,
  });

  if (!aiRes.ok || !aiRes.content) {
    return NextResponse.json(
      {
        ok: false,
        configured: aiRes.configured,
        error: aiRes.error || 'Lyca could not generate a response.',
      },
      { status: aiRes.configured ? 502 : 503 }
    );
  }

  const now = new Date().toISOString();
  const nextMessages = [
    ...existingMessages,
    { role: 'user' as const, content: userMessage, createdAt: now },
    { role: 'assistant' as const, content: aiRes.content, createdAt: now },
  ];

  let convId = parsed.data.conversationId ?? null;
  if (convId) {
    await supabase
      .from('ai_conversations')
      .update({ messages: nextMessages, language, updated_at: now })
      .eq('id', convId)
      .eq('user_id', ctx.userId);
  } else {
    const { data: created } = await supabase
      .from('ai_conversations')
      .insert({
        user_id: ctx.userId,
        title: userMessage.slice(0, 60),
        language,
        messages: nextMessages,
      })
      .select('id')
      .single();
    convId = created?.id ?? null;
  }

  return NextResponse.json({
    ok: true,
    configured: true,
    conversationId: convId,
    reply: aiRes.content,
    messages: nextMessages,
  });
}
