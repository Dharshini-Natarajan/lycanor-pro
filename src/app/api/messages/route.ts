import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';

const TOPIC_CATEGORIES = ['general', 'learning', 'technical', 'projects', 'feedback'] as const;

const createConvSchema = z.object({
  action: z.literal('create_conversation'),
  subject: z.string().min(3).max(160),
  topicCategory: z.enum(TOPIC_CATEGORIES).optional().default('general'),
  initialMessage: z.string().min(2).max(3000),
});

const sendMsgSchema = z.object({
  action: z.literal('send_message'),
  conversationId: z.string().uuid(),
  body: z.string().min(1).max(3000),
});

const markReadSchema = z.object({
  action: z.literal('mark_read'),
  conversationId: z.string().uuid(),
});

const postSchema = z.discriminatedUnion('action', [createConvSchema, sendMsgSchema, markReadSchema]);

interface RawMessage {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

interface RawParticipant {
  user_id: string;
  role_in_thread: string;
  last_read_at: string | null;
}

interface RawConversation {
  id: string;
  subject: string;
  conversation_type: string;
  status: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  topic_category?: string;
  resolved_at?: string | null;
  messages: RawMessage[];
  conversation_participants: RawParticipant[];
}

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const adminDb = createAdminSupabaseClient();

  let { data: convs, error } = await supabase
    .from('conversations')
    .select(
      'id, subject, conversation_type, status, topic_category, resolved_at, created_by, created_at, updated_at, messages(id, sender_id, body, created_at), conversation_participants(user_id, role_in_thread, last_read_at)'
    )
    .order('updated_at', { ascending: false });

  // Graceful fallback if migration 0005 columns aren't applied yet
  if (error && (error.code === '42703' || error.message?.includes('topic_category'))) {
    const fallback = await supabase
      .from('conversations')
      .select(
        'id, subject, conversation_type, status, created_by, created_at, updated_at, messages(id, sender_id, body, created_at), conversation_participants(user_id, role_in_thread, last_read_at)'
      )
      .order('updated_at', { ascending: false });
    convs = (fallback.data as unknown as typeof convs) ?? [];
    error = fallback.error;
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const typed = (convs ?? []) as unknown as RawConversation[];

  // Lookup sender display names safely without exposing contact PII
  const senderIds = Array.from(
    new Set(typed.flatMap((c) => (c.messages ?? []).map((m) => m.sender_id)))
  );
  const nameMap = new Map<string, { full_name: string; role: string }>();
  if (senderIds.length > 0 && adminDb) {
    const { data: profs } = await adminDb
      .from('profiles')
      .select('id, full_name, role')
      .in('id', senderIds);
    for (const p of profs ?? []) {
      nameMap.set(p.id, { full_name: p.full_name, role: p.role });
    }
  }

  const enriched = typed.map((c) => {
    const sortedMessages = [...(c.messages ?? [])]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map((m) => {
        const sender = nameMap.get(m.sender_id);
        return {
          ...m,
          sender_name:
            m.sender_id === ctx.userId
              ? ctx.profile?.full_name || 'You'
              : sender?.role === 'admin'
              ? `${sender.full_name} (LYCANOR Admin)`
              : sender?.full_name || 'LYCANOR Team',
          sender_role: sender?.role || (m.sender_id === ctx.userId ? ctx.role : 'admin'),
        };
      });

    const myParticipant = (c.conversation_participants ?? []).find(
      (p) => p.user_id === ctx.userId
    );
    const otherParticipants = (c.conversation_participants ?? []).filter(
      (p) => p.user_id !== ctx.userId
    );

    const myLastReadMs = myParticipant?.last_read_at
      ? new Date(myParticipant.last_read_at).getTime()
      : 0;

    const unreadCount = sortedMessages.filter(
      (m) => m.sender_id !== ctx.userId && new Date(m.created_at).getTime() > myLastReadMs
    ).length;

    const otherLastReadAt = otherParticipants.reduce<string | null>((latest, p) => {
      if (!p.last_read_at) return latest;
      if (!latest || new Date(p.last_read_at).getTime() > new Date(latest).getTime()) {
        return p.last_read_at;
      }
      return latest;
    }, null);

    return {
      id: c.id,
      subject: c.subject,
      conversation_type: c.conversation_type,
      status: c.status,
      topic_category: c.topic_category || 'general',
      resolved_at: c.resolved_at || null,
      created_at: c.created_at,
      updated_at: c.updated_at,
      unreadCount,
      otherLastReadAt,
      messages: sortedMessages,
    };
  });

  // Sort unread first, then newest activity
  enriched.sort((a, b) => {
    if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
    if (b.unreadCount > 0 && a.unreadCount === 0) return 1;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  const totalUnread = enriched.reduce((sum, c) => sum + c.unreadCount, 0);

  return NextResponse.json({ conversations: enriched, totalUnread });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'messages:send'), 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many messages sent.' }, { status: 429 });
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = postSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid message payload.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  const adminDb = createAdminSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  if (parsed.data.action === 'create_conversation') {
    const convType = ctx.role === 'company' ? 'company_admin' : 'learner_admin';
    const cleanSubject = sanitizePlainText(parsed.data.subject, 160);
    const cleanBody = sanitizePlainText(parsed.data.initialMessage, 3000);

    let insertRes = await supabase
      .from('conversations')
      .insert({
        subject: cleanSubject,
        conversation_type: convType,
        topic_category: parsed.data.topicCategory,
        created_by: ctx.userId,
        status: 'open',
      })
      .select('id')
      .single();

    if (insertRes.error && insertRes.error.message?.includes('topic_category')) {
      insertRes = await supabase
        .from('conversations')
        .insert({
          subject: cleanSubject,
          conversation_type: convType,
          created_by: ctx.userId,
          status: 'open',
        })
        .select('id')
        .single();
    }

    if (insertRes.error || !insertRes.data) {
      return NextResponse.json(
        { error: insertRes.error?.message || 'Could not start conversation.' },
        { status: 400 }
      );
    }

    const convId = insertRes.data.id;
    const db = adminDb ?? supabase;
    const nowIso = new Date().toISOString();

    await db.from('conversation_participants').upsert(
      {
        conversation_id: convId,
        user_id: ctx.userId,
        role_in_thread: ctx.role || 'participant',
        last_read_at: nowIso,
      },
      { onConflict: 'conversation_id,user_id' }
    );

    if (adminDb) {
      const { data: admins } = await adminDb
        .from('profiles')
        .select('id')
        .eq('role', 'admin')
        .eq('account_status', 'active');

      for (const a of admins ?? []) {
        if (a.id !== ctx.userId) {
          await adminDb.from('conversation_participants').upsert(
            {
              conversation_id: convId,
              user_id: a.id,
              role_in_thread: 'admin',
            },
            { onConflict: 'conversation_id,user_id' }
          );

          await adminDb.from('notifications').insert({
            user_id: a.id,
            category: 'support',
            title: `New message from ${ctx.profile?.full_name || 'User'}`,
            body: `${cleanSubject}: ${cleanBody.slice(0, 120)}`,
            link_url: '/admin',
          });
        }
      }
    }

    const { error: msgErr } = await db.from('messages').insert({
      conversation_id: convId,
      sender_id: ctx.userId,
      body: cleanBody,
    });

    if (msgErr) {
      return NextResponse.json({ error: msgErr.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, conversationId: convId });
  }

  if (parsed.data.action === 'send_message') {
    const { data: conv } = await supabase
      .from('conversations')
      .select('id, subject, conversation_type, status')
      .eq('id', parsed.data.conversationId)
      .maybeSingle();

    if (!conv) {
      return NextResponse.json({ error: 'Conversation not found or access denied.' }, { status: 403 });
    }

    if (ctx.role === 'company' && conv.conversation_type === 'internal_project') {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const cleanBody = sanitizePlainText(parsed.data.body, 3000);
    const { error } = await supabase.from('messages').insert({
      conversation_id: parsed.data.conversationId,
      sender_id: ctx.userId,
      body: cleanBody,
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    const nowIso = new Date().toISOString();
    const db = adminDb ?? supabase;

    // Reopen resolved conversation automatically if user writes back
    await db
      .from('conversations')
      .update({
        updated_at: nowIso,
        ...(conv.status === 'resolved' ? { status: 'open', resolved_at: null } : {}),
      })
      .eq('id', parsed.data.conversationId);

    await db
      .from('conversation_participants')
      .update({ last_read_at: nowIso })
      .eq('conversation_id', parsed.data.conversationId)
      .eq('user_id', ctx.userId);

    if (adminDb && ctx.role !== 'admin') {
      const { data: admins } = await adminDb
        .from('profiles')
        .select('id')
        .eq('role', 'admin')
        .eq('account_status', 'active');

      for (const a of admins ?? []) {
        if (a.id !== ctx.userId) {
          await adminDb.from('notifications').insert({
            user_id: a.id,
            category: 'support',
            title: `Follow-up in "${conv.subject}"`,
            body: `${ctx.profile?.full_name || 'Member'}: ${cleanBody.slice(0, 120)}`,
            link_url: '/admin',
          });
        }
      }
    }

    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === 'mark_read') {
    const { data: conv } = await supabase
      .from('conversations')
      .select('id')
      .eq('id', parsed.data.conversationId)
      .maybeSingle();

    if (!conv) {
      return NextResponse.json({ error: 'Conversation not found.' }, { status: 403 });
    }

    const db = adminDb ?? supabase;
    await db
      .from('conversation_participants')
      .upsert(
        {
          conversation_id: parsed.data.conversationId,
          user_id: ctx.userId,
          role_in_thread: ctx.role || 'participant',
          last_read_at: new Date().toISOString(),
        },
        { onConflict: 'conversation_id,user_id' }
      );

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
}

export async function PATCH(req: Request) {
  return POST(req);
}
