import { NextResponse } from 'next/server';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { logAuditEvent } from '@/lib/security/audit';
import { sanitizePlainText } from '@/lib/security/validation';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') || '/home';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/home';

  if (!code) {
    return NextResponse.redirect(`${origin}/auth/verify?error=missing_code`);
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/auth/login?error=unconfigured`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/auth/verify?error=expired_or_invalid`);
  }

  const adminClient = createAdminSupabaseClient();
  const db = adminClient ?? supabase;
  const user = data.user;
  const email = user.email ?? '';
  const nowIso = new Date().toISOString();

  const { data: existingProfile } = await db
    .from('profiles')
    .select('id, role, headline, skills')
    .eq('id', user.id)
    .maybeSingle();

  let redirectTarget = safeNext;

  if (!existingProfile && email) {
    const rawName =
      String(
        user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          email.split('@')[0] ||
          'LYCANOR Member'
      );
    const fullName = sanitizePlainText(rawName, 100) || 'LYCANOR Member';
    const avatarUrl =
      typeof user.user_metadata?.avatar_url === 'string'
        ? user.user_metadata.avatar_url
        : typeof user.user_metadata?.picture === 'string'
        ? user.user_metadata.picture
        : null;

    await db.from('profiles').upsert({
      id: user.id,
      role: 'learner',
      full_name: fullName,
      email,
      avatar_url: avatarUrl,
      country: 'India',
      is_email_verified: true,
      account_status: 'active',
      consent_terms_at: nowIso,
      consent_privacy_at: nowIso,
    });

    await db.from('account_settings').upsert({ user_id: user.id });
    await db.from('user_roles').upsert({ user_id: user.id, role: 'learner' });
    await db.from('study_schedules').upsert({ user_id: user.id });

    await logAuditEvent({
      actorId: user.id,
      actorRole: 'learner',
      action: 'account.oauth_registered',
      entityType: 'profile',
      entityId: user.id,
    });

    redirectTarget = '/onboarding';
  } else {
    await db
      .from('profiles')
      .update({
        is_email_verified: true,
        account_status: 'active',
      })
      .eq('id', user.id);

    await db
      .from('company_profiles')
      .update({ account_status: 'active' })
      .eq('owner_id', user.id);

    await logAuditEvent({
      actorId: user.id,
      action: 'account.email_verified',
      entityType: 'profile',
      entityId: user.id,
    });
  }

  return NextResponse.redirect(`${origin}${redirectTarget}`);
}
