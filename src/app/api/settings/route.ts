import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { evaluatePasswordStrength, sanitizePlainText } from '@/lib/security/validation';
import { logAuditEvent } from '@/lib/security/audit';

const updateSettingsSchema = z.object({
  action: z.literal('update_preferences'),
  learning_mode: z.enum(['guided', 'balanced', 'accelerated']).optional(),
  daily_study_target_minutes: z.number().int().min(15).max(360).optional(),
  preferred_language: z.string().min(2).max(40).optional(),
  reminder_time: z.string().max(10).optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
  email_notifications: z.boolean().optional(),
  in_app_notifications: z.boolean().optional(),
  learning_reminders: z.boolean().optional(),
  project_notifications: z.boolean().optional(),
  community_notifications: z.boolean().optional(),
  marketing_emails: z.boolean().optional(),
  post_visibility_default: z.enum(['public', 'community', 'private']).optional(),
  show_skills_publicly: z.boolean().optional(),
  cookie_consent: z.record(z.string(), z.boolean()).optional(),
  accessibility_options: z.record(z.string(), z.unknown()).optional(),
});

const changePasswordSchema = z.object({
  action: z.literal('change_password'),
  newPassword: z.string().min(12).max(128),
  confirmPassword: z.string(),
});

const privacyRequestSchema = z.object({
  action: z.enum(['request_export', 'request_deletion', 'deactivate_account']),
  reason: z.string().max(500).optional(),
});

const postSchema = z.discriminatedUnion('action', [
  updateSettingsSchema,
  changePasswordSchema,
  privacyRequestSchema,
]);

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const [settingsRes, sessionsRes, privacyRes] = await Promise.all([
    supabase
      .from('account_settings')
      .select('*')
      .eq('user_id', ctx.userId)
      .maybeSingle(),
    supabase
      .from('user_sessions')
      .select('id, device_label, last_active_at, revoked_at, created_at')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('data_privacy_requests')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  return NextResponse.json({
    settings: settingsRes.data ?? null,
    sessions: sessionsRes.data ?? [],
    privacyRequests: privacyRes.data ?? [],
  });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = postSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid settings payload.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const data = parsed.data;

  if (data.action === 'update_preferences') {
    const { action: _, ...fields } = data;
    void _;
    const { error } = await supabase
      .from('account_settings')
      .upsert(
        { user_id: ctx.userId, ...fields, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      );
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (data.action === 'change_password') {
    if (data.newPassword !== data.confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }
    if (!evaluatePasswordStrength(data.newPassword).valid) {
      return NextResponse.json(
        { error: 'Password must be 12+ characters with at least 3 character classes.' },
        { status: 400 }
      );
    }
    const { error } = await supabase.auth.updateUser({ password: data.newPassword });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await logAuditEvent({
      actorId: ctx.userId,
      actorRole: ctx.role,
      action: 'account.password_changed',
      entityType: 'profile',
      entityId: ctx.userId,
    });
    return NextResponse.json({ ok: true });
  }

  if (data.action === 'request_export') {
    const [profileRes, settingsRes, enrolRes, notesRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', ctx.userId).maybeSingle(),
      supabase.from('account_settings').select('*').eq('user_id', ctx.userId).maybeSingle(),
      supabase.from('user_enrolments').select('*').eq('user_id', ctx.userId),
      supabase.from('personal_notes').select('*').eq('user_id', ctx.userId),
    ]);

    await supabase.from('data_privacy_requests').insert({
      user_id: ctx.userId,
      request_type: 'export',
      status: 'completed',
      reason: 'User-initiated data export',
      processed_at: new Date().toISOString(),
    });

    await logAuditEvent({
      actorId: ctx.userId,
      actorRole: ctx.role,
      action: 'privacy.data_exported',
      entityType: 'profile',
      entityId: ctx.userId,
    });

    return NextResponse.json({
      ok: true,
      exportPayload: {
        exportedAt: new Date().toISOString(),
        profile: profileRes.data,
        settings: settingsRes.data,
        enrolments: enrolRes.data,
        personalNotes: notesRes.data,
      },
    });
  }

  if (data.action === 'request_deletion' || data.action === 'deactivate_account') {
    const nextStatus =
      data.action === 'request_deletion' ? 'deletion_requested' : 'deactivated';

    await supabase
      .from('profiles')
      .update({ account_status: nextStatus })
      .eq('id', ctx.userId);

    if (data.action === 'request_deletion') {
      await supabase.from('data_privacy_requests').insert({
        user_id: ctx.userId,
        request_type: 'deletion',
        status: 'pending',
        reason: data.reason ? sanitizePlainText(data.reason, 500) : 'User requested deletion',
      });
    }

    await logAuditEvent({
      actorId: ctx.userId,
      actorRole: ctx.role,
      action: `account.${nextStatus}`,
      entityType: 'profile',
      entityId: ctx.userId,
    });

    await supabase.auth.signOut({ scope: 'global' });
    return NextResponse.json({ ok: true, signedOut: true });
  }

  return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
}
