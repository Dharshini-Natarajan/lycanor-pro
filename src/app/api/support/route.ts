import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';

const createTicketSchema = z.object({
  action: z.literal('create_ticket'),
  category: z.string().min(2).max(80),
  subject: z.string().min(3).max(160),
  description: z.string().min(10).max(3000),
});

const replyTicketSchema = z.object({
  action: z.literal('reply_ticket'),
  ticketId: z.string().uuid(),
  body: z.string().min(2).max(2000),
});

const postSchema = z.discriminatedUnion('action', [createTicketSchema, replyTicketSchema]);

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { data } = await supabase
    .from('support_tickets')
    .select('*, ticket_messages(id, body, is_admin_reply, created_at)')
    .eq('user_id', ctx.userId)
    .order('updated_at', { ascending: false });

  return NextResponse.json({ tickets: data ?? [] });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = postSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid support ticket payload.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  if (parsed.data.action === 'create_ticket') {
    const { data: ticket, error } = await supabase
      .from('support_tickets')
      .insert({
        user_id: ctx.userId,
        category: sanitizePlainText(parsed.data.category, 80),
        subject: sanitizePlainText(parsed.data.subject, 160),
        description: sanitizePlainText(parsed.data.description, 3000),
        status: 'open',
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, ticket });
  }

  if (parsed.data.action === 'reply_ticket') {
    const { error } = await supabase.from('ticket_messages').insert({
      ticket_id: parsed.data.ticketId,
      sender_id: ctx.userId,
      body: sanitizePlainText(parsed.data.body, 2000),
      is_admin_reply: ctx.role === 'admin',
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
}
