import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { callConfiguredAi } from '@/lib/ai/provider';
import { sanitizePlainText } from '@/lib/security/validation';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';

const schema = z.object({
  title: z.string().min(2).max(160),
  sourceType: z.enum(['upload', 'link', 'transcript', 'audio']),
  sourceUrl: z.string().url().optional().or(z.literal('')),
  transcriptText: z.string().min(30).max(30000),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'studio:video'), 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          'Provide a title and at least 30 characters of transcript or lecture notes (LYCANOR respects platform access controls and never bypasses video DRM).',
      },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const cleanTranscript = sanitizePlainText(parsed.data.transcriptText, 30000);
  const cleanTitle = sanitizePlainText(parsed.data.title, 160);

  const aiRes = await callConfiguredAi({
    userId: ctx.userId,
    feature: 'video_summary',
    jsonMode: true,
    systemPrompt:
      'You are LYCANOR Video Study Studio. Return strictly valid JSON with keys: summary (string), topic_explanations (array of {topic, explanation}), timestamps (array of {time, label}), key_concepts (string[]), revision_notes (string), practice_questions (array of {question, answer}).',
    userPrompt: `Video Title: ${cleanTitle}\nSource Type: ${parsed.data.sourceType}\n${
      parsed.data.sourceUrl ? `Source URL: ${parsed.data.sourceUrl}\n` : ''
    }Transcript / Notes:\n${cleanTranscript.slice(0, 18000)}`,
  });

  if (!aiRes.ok || !aiRes.content) {
    return NextResponse.json(
      {
        ok: false,
        configured: aiRes.configured,
        error: aiRes.error || 'Video summarisation failed.',
      },
      { status: aiRes.configured ? 502 : 503 }
    );
  }

  let out: Record<string, unknown>;
  try {
    out = JSON.parse(aiRes.content) as Record<string, unknown>;
  } catch {
    out = { summary: aiRes.content };
  }

  const { data: saved, error } = await supabase
    .from('video_summaries')
    .insert({
      user_id: ctx.userId,
      title: cleanTitle,
      source_type: parsed.data.sourceType,
      source_url: parsed.data.sourceUrl || null,
      transcript_text: cleanTranscript,
      summary: String(out.summary || ''),
      topic_explanations: Array.isArray(out.topic_explanations) ? out.topic_explanations : [],
      timestamps: Array.isArray(out.timestamps) ? out.timestamps : [],
      key_concepts: Array.isArray(out.key_concepts) ? out.key_concepts : [],
      revision_notes: String(out.revision_notes || ''),
      practice_questions: Array.isArray(out.practice_questions) ? out.practice_questions : [],
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, configured: true, videoSummary: saved });
}
