import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { checkAgeEligibility, evaluatePasswordStrength, sanitizePlainText } from '@/lib/security/validation';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';
import { logAuditEvent } from '@/lib/security/audit';

const individualSchema = z.object({
  accountType: z.literal('learner'),
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(12).max(128),
  confirmPassword: z.string(),
  dateOfBirth: z.string().min(8),
  country: z.string().min(2).max(80),
  guardianConsentGiven: z.boolean().optional(),
  guardianEmail: z.string().email().optional().or(z.literal('')),
  acceptTerms: z.literal(true),
  acceptPrivacy: z.literal(true),
});

const companySchema = z.object({
  accountType: z.literal('company'),
  companyName: z.string().min(2).max(120),
  businessEmail: z.string().email(),
  password: z.string().min(12).max(128),
  confirmPassword: z.string(),
  industry: z.string().min(2).max(80),
  contactPerson: z.string().min(2).max(100),
  website: z.string().url().optional().or(z.literal('')),
  country: z.string().min(2).max(80),
  acceptTerms: z.literal(true),
  acceptPrivacy: z.literal(true),
});

const signupSchema = z.discriminatedUnion('accountType', [individualSchema, companySchema]);

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'auth:signup'), 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many registration attempts. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          'Authentication backend is not configured yet. Please configure Supabase environment variables.',
        configured: false,
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request payload.' }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check all required registration fields.' },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.password !== data.confirmPassword) {
    return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
  }

  const pwCheck = evaluatePasswordStrength(data.password);
  if (!pwCheck.valid) {
    return NextResponse.json(
      {
        error:
          'Password must be at least 12 characters and include at least 3 character types (uppercase, lowercase, numbers, symbols).',
      },
      { status: 400 }
    );
  }

  let requiresGuardian = false;
  if (data.accountType === 'learner') {
    const ageCheck = checkAgeEligibility(data.dateOfBirth);
    if (!ageCheck.eligible) {
      return NextResponse.json({ error: ageCheck.error }, { status: 400 });
    }
    requiresGuardian = ageCheck.requiresGuardianConsent;
    if (requiresGuardian && !data.guardianConsentGiven) {
      return NextResponse.json(
        {
          error:
            'Learners aged 16–17 require guardian acknowledgement and consent confirmation.',
        },
        { status: 400 }
      );
    }
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase client unavailable.' }, { status: 503 });
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const email = data.accountType === 'learner' ? data.email : data.businessEmail;
  const fullName =
    data.accountType === 'learner'
      ? sanitizePlainText(data.fullName, 100)
      : sanitizePlainText(data.contactPerson, 100);

  const { data: authData, error: signUpError } = await supabase.auth.signUp({
    email,
    password: data.password,
    options: {
      emailRedirectTo: `${appUrl}/auth/callback?next=/onboarding`,
      data: {
        role: data.accountType,
        full_name: fullName,
      },
    },
  });

  if (signUpError || !authData.user) {
    return NextResponse.json(
      { error: signUpError?.message || 'Unable to create account.' },
      { status: 400 }
    );
  }

  const userId = authData.user.id;
  const adminClient = createAdminSupabaseClient();
  const db = adminClient ?? supabase;
  const nowIso = new Date().toISOString();

  await db.from('profiles').upsert({
    id: userId,
    role: data.accountType,
    full_name: fullName,
    email,
    date_of_birth: data.accountType === 'learner' ? data.dateOfBirth : null,
    country: sanitizePlainText(data.country, 80),
    is_email_verified: Boolean(authData.user.email_confirmed_at),
    account_status: authData.user.email_confirmed_at ? 'active' : 'pending_verification',
    guardian_consent_required: requiresGuardian,
    guardian_consent_given: data.accountType === 'learner' ? Boolean(data.guardianConsentGiven) : false,
    guardian_email:
      data.accountType === 'learner' && data.guardianEmail ? data.guardianEmail : null,
    consent_terms_at: nowIso,
    consent_privacy_at: nowIso,
  });

  await db.from('account_settings').upsert({ user_id: userId });
  await db.from('user_roles').upsert({ user_id: userId, role: data.accountType });

  if (data.accountType === 'learner') {
    await db.from('study_schedules').upsert({ user_id: userId });
  } else {
    const { data: companyRow } = await db
      .from('company_profiles')
      .insert({
        owner_id: userId,
        company_name: sanitizePlainText(data.companyName, 120),
        business_email: email,
        industry: sanitizePlainText(data.industry, 80),
        contact_person: fullName,
        website: data.website || null,
        country: sanitizePlainText(data.country, 80),
        account_status: authData.user.email_confirmed_at ? 'active' : 'pending_verification',
      })
      .select('id')
      .single();

    if (companyRow?.id) {
      await db.from('company_members').insert({
        company_id: companyRow.id,
        user_id: userId,
        title: 'Primary Contact',
        is_primary: true,
      });
    }
  }

  await logAuditEvent({
    actorId: userId,
    actorRole: data.accountType,
    action: 'account.registered',
    entityType: 'profile',
    entityId: userId,
    metadata: { accountType: data.accountType },
  });

  return NextResponse.json({
    ok: true,
    requiresEmailVerification: !authData.user.email_confirmed_at,
    email,
  });
}
