import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';

const interactSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('toggle_like') }),
  z.object({ action: z.literal('toggle_save') }),
  z.object({
    action: z.literal('comment'),
    content: z.string().min(1).max(800),
    parentCommentId: z.string().uuid().optional().nullable(),
  }),
  z.object({
    action: z.literal('report'),
    reason: z.string().min(3).max(160),
    details: z.string().max(800).optional(),
  }),
]);

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const rl = checkRateLimit(getRequestClientKey(req, 'posts:interact'), 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many actions. Slow down.' }, { status: 429 });
  }

  const { id } = await context.params;
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Sign in with a verified account to interact.' }, { status: 401 });
  }

  const parsed = interactSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid interaction payload.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const data = parsed.data;
  if (data.action === 'toggle_like') {
    const { data: existing } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', id)
      .eq('user_id', ctx.userId)
      .maybeSingle();

    if (existing) {
      await supabase.from('likes').delete().eq('id', existing.id);
      return NextResponse.json({ ok: true, liked: false });
    } else {
      await supabase.from('likes').insert({ post_id: id, user_id: ctx.userId });
      return NextResponse.json({ ok: true, liked: true });
    }
  }

  if (data.action === 'toggle_save') {
    const { data: existing } = await supabase
      .from('saved_posts')
      .select('id')
      .eq('post_id', id)
      .eq('user_id', ctx.userId)
      .maybeSingle();

    if (existing) {
      await supabase.from('saved_posts').delete().eq('id', existing.id);
      return NextResponse.json({ ok: true, saved: false });
    } else {
      await supabase.from('saved_posts').insert({ post_id: id, user_id: ctx.userId });
      return NextResponse.json({ ok: true, saved: true });
    }
  }

  if (data.action === 'comment') {
    const { error } = await supabase.from('comments').insert({
      post_id: id,
      author_id: ctx.userId,
      parent_comment_id: data.parentCommentId ?? null,
      content: sanitizePlainText(data.content, 800),
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (data.action === 'report') {
    const { error } = await supabase.from('post_reports').insert({
      post_id: id,
      reporter_id: ctx.userId,
      reason: sanitizePlainText(data.reason, 160),
      details: data.details ? sanitizePlainText(data.details, 800) : null,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
}
