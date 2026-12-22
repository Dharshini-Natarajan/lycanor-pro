import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { logAuditEvent } from '@/lib/security/audit';

const learnerOnboardingSchema = z.object({
  headline: z.string().max(160).optional(),
  bio: z.string().max(1500).optional(),
  education: z.string().max(240).optional(),
  careerGoals: z.string().max(600).optional(),
  interests: z.array(z.string()).max(15).optional(),
  skills: z.array(z.string()).max(25).optional(),
  learningMode: z.enum(['guided', 'balanced', 'accelerated']).optional(),
  dailyTargetMinutes: z.number().int().min(15).max(360).optional(),
  preferredLanguage: z.string().max(40).optional(),
});

const companyOnboardingSchema = z.object({
  description: z.string().max(1500).optional(),
  website: z.string().url().optional().or(z.literal('')),
  industry: z.string().max(100).optional(),
});

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication and email verification required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));

  if (ctx.role === 'company') {
    const parsed = companyOnboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid company onboarding fields.' }, { status: 400 });
    }
    const { error } = await supabase
      .from('company_profiles')
      .update({
        description: parsed.data.description ? sanitizePlainText(parsed.data.description, 1500) : null,
        website: parsed.data.website || null,
        industry: parsed.data.industry ? sanitizePlainText(parsed.data.industry, 100) : undefined,
        updated_at: new Date().toISOString(),
      })
      .eq('owner_id', ctx.userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  } else {
    const parsed = learnerOnboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid learner onboarding fields.' }, { status: 400 });
    }

    const { error: pErr } = await supabase
      .from('profiles')
      .update({
        headline: parsed.data.headline ? sanitizePlainText(parsed.data.headline, 160) : null,
        bio: parsed.data.bio ? sanitizePlainText(parsed.data.bio, 1500) : null,
        education: parsed.data.education ? sanitizePlainText(parsed.data.education, 240) : null,
        career_goals: parsed.data.careerGoals ? sanitizePlainText(parsed.data.careerGoals, 600) : null,
        interests: parsed.data.interests ?? [],
        skills: parsed.data.skills ?? [],
        updated_at: new Date().toISOString(),
      })
      .eq('id', ctx.userId);

    if (pErr) {
      return NextResponse.json({ error: pErr.message }, { status: 400 });
    }

    await supabase
      .from('account_settings')
      .upsert({
        user_id: ctx.userId,
        learning_mode: parsed.data.learningMode ?? 'balanced',
        daily_study_target_minutes: parsed.data.dailyTargetMinutes ?? 60,
        preferred_language: parsed.data.preferredLanguage ?? 'English',
        updated_at: new Date().toISOString(),
      });

    await supabase
      .from('study_schedules')
      .upsert({
        user_id: ctx.userId,
        daily_target_minutes: parsed.data.dailyTargetMinutes ?? 60,
      });
  }

  await logAuditEvent({
    actorId: ctx.userId,
    actorRole: ctx.role,
    action: 'account.onboarding_completed',
    entityType: 'profile',
    entityId: ctx.userId,
  });

  return NextResponse.json({ ok: true });
}
