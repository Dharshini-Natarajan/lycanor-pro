import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const patchSchema = z.object({
  action: z.enum(['mark_read', 'mark_all_read', 'clear_all']),
  id: z.string().uuid().optional(),
});

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { data } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', ctx.userId)
    .order('created_at', { ascending: false })
    .limit(50);

  return NextResponse.json({ notifications: data ?? [] });
}

export async function PATCH(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  if (parsed.data.action === 'mark_read' && parsed.data.id) {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', parsed.data.id)
      .eq('user_id', ctx.userId);
  } else if (parsed.data.action === 'mark_all_read') {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', ctx.userId)
      .eq('is_read', false);
  } else if (parsed.data.action === 'clear_all') {
    await supabase.from('notifications').delete().eq('user_id', ctx.userId);
  }

  return NextResponse.json({ ok: true });
}
