import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';

const followSchema = z.object({
  targetUserId: z.string().uuid(),
});

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }
  if (ctx.role === 'company') {
    return NextResponse.json(
      { error: 'Company accounts connect through LYCANOR administration rather than directly following learners.' },
      { status: 403 }
    );
  }

  const parsed = followSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid user ID.' }, { status: 400 });

  if (parsed.data.targetUserId === ctx.userId) {
    return NextResponse.json({ error: 'Cannot follow yourself.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { data: existing } = await supabase
    .from('user_follows')
    .select('id')
    .eq('follower_id', ctx.userId)
    .eq('following_id', parsed.data.targetUserId)
    .maybeSingle();

  if (existing) {
    await supabase.from('user_follows').delete().eq('id', existing.id);
    return NextResponse.json({ ok: true, following: false });
  }

  const { error } = await supabase.from('user_follows').insert({
    follower_id: ctx.userId,
    following_id: parsed.data.targetUserId,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const adminDb = createAdminSupabaseClient();
  if (adminDb) {
    await adminDb.from('notifications').insert({
      user_id: parsed.data.targetUserId,
      category: 'announcement',
      title: 'New Community Connection',
      body: `${ctx.profile?.full_name || 'A LYCANOR member'} connected with your profile.`,
      link_url: '/community',
    });
  }

  return NextResponse.json({ ok: true, following: true });
}
