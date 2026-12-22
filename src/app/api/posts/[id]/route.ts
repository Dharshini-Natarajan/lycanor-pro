import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { logAuditEvent } from '@/lib/security/audit';

const updateSchema = z.object({
  caption: z.string().min(3).max(2000),
  visibility: z.enum(['public', 'community', 'private']).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const parsed = updateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid post update.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { error } = await supabase
    .from('posts')
    .update({
      caption: sanitizePlainText(parsed.data.caption, 2000),
      ...(parsed.data.visibility ? { visibility: parsed.data.visibility } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('author_id', ctx.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const query = supabase.from('posts').delete().eq('id', id);
  const { error } = ctx.role === 'admin' ? await query : await query.eq('author_id', ctx.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAuditEvent({
    actorId: ctx.userId,
    actorRole: ctx.role,
    action: 'community.post_deleted',
    entityType: 'post',
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
