import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';
import { logAuditEvent } from '@/lib/security/audit';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'auth:login'), 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please wait a minute before trying again.' },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Authentication backend is not configured yet.', configured: false },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please enter a valid email and password.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 503 });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return NextResponse.json(
      { error: error?.message || 'Invalid email or password.' },
      { status: 401 }
    );
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, account_status, is_email_verified')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profile?.account_status === 'deactivated' || profile?.account_status === 'deletion_requested') {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: 'This account has been deactivated or scheduled for deletion.' },
      { status: 403 }
    );
  }

  const emailVerified = Boolean(data.user.email_confirmed_at);
  const userAgent = req.headers.get('user-agent') || 'Unknown browser';

  if (emailVerified) {
    await supabase.from('user_sessions').insert({
      user_id: data.user.id,
      device_label: userAgent.slice(0, 80),
      user_agent: userAgent.slice(0, 240),
    });

    // Security login alert notification
    await supabase.from('notifications').insert({
      user_id: data.user.id,
      category: 'security',
      title: 'New sign-in detected',
      body: `Signed in from ${userAgent.slice(0, 60)}. If this was not you, visit Settings > Security immediately.`,
      link_url: '/settings#security',
    });
  }

  await logAuditEvent({
    actorId: data.user.id,
    actorRole: profile?.role ?? 'learner',
    action: 'account.login',
    entityType: 'session',
    entityId: data.user.id,
  });

  return NextResponse.json({
    ok: true,
    emailVerified,
    role: profile?.role ?? 'learner',
    redirectTo: emailVerified ? '/home' : '/auth/verify',
  });
}
