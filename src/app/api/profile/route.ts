import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { logAuditEvent } from '@/lib/security/audit';

const updateLearnerSchema = z.object({
  full_name: z.string().min(2).max(100),
  username: z
    .string()
    .regex(/^[a-zA-Z0-9_]{3,30}$/, 'Username must be 3-30 letters, numbers, or underscores.')
    .optional()
    .or(z.literal(''))
    .nullable(),
  member_type: z
    .enum(['student', 'job_seeker', 'freelancer', 'professional', 'staff', 'alumni', 'guest'])
    .optional(),
  phone: z.string().max(30).optional().nullable(),
  country: z.string().min(2).max(80),
  headline: z.string().max(160).optional().nullable(),
  bio: z.string().max(2000).optional().nullable(),
  education: z.string().max(240).optional().nullable(),
  career_goals: z.string().max(800).optional().nullable(),
  target_role: z.string().max(120).optional().nullable(),
  github_url: z.string().url().optional().or(z.literal('')).nullable(),
  portfolio_url: z.string().url().optional().or(z.literal('')).nullable(),
  resume_url: z.string().url().optional().or(z.literal('')).nullable(),
  interests: z.array(z.string()).max(20).optional(),
  skills: z.array(z.string()).max(40).optional(),
  experience: z
    .array(
      z.object({
        title: z.string().max(100),
        org: z.string().max(100),
        period: z.string().max(60),
        summary: z.string().max(500).optional(),
      })
    )
    .max(12)
    .optional(),
  certifications: z
    .array(
      z.object({
        name: z.string().max(120),
        issuer: z.string().max(100),
        date: z.string().max(40).optional(),
        url: z.string().max(300).optional(),
      })
    )
    .max(20)
    .optional(),
  profile_visibility: z.enum(['public', 'community', 'private']).optional(),
});

const updateCompanySchema = z.object({
  company_name: z.string().min(2).max(120),
  industry: z.string().min(2).max(100),
  contact_person: z.string().min(2).max(100),
  website: z.string().url().optional().or(z.literal('')).nullable(),
  country: z.string().min(2).max(80),
  description: z.string().max(2000).optional().nullable(),
});

export async function PATCH(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));

  if (ctx.role === 'company') {
    const parsed = updateCompanySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid company profile fields.' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('company_profiles')
      .update({
        company_name: sanitizePlainText(parsed.data.company_name, 120),
        industry: sanitizePlainText(parsed.data.industry, 100),
        contact_person: sanitizePlainText(parsed.data.contact_person, 100),
        website: parsed.data.website || null,
        country: sanitizePlainText(parsed.data.country, 80),
        description: parsed.data.description
          ? sanitizePlainText(parsed.data.description, 2000)
          : null,
        updated_at: new Date().toISOString(),
      })
      .eq('owner_id', ctx.userId);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else {
    const parsed = updateLearnerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid profile fields.' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: sanitizePlainText(parsed.data.full_name, 100),
        username: parsed.data.username ? parsed.data.username.toLowerCase() : null,
        member_type: parsed.data.member_type ?? undefined,
        phone: parsed.data.phone ? sanitizePlainText(parsed.data.phone, 30) : null,
        country: sanitizePlainText(parsed.data.country, 80),
        headline: parsed.data.headline ? sanitizePlainText(parsed.data.headline, 160) : null,
        bio: parsed.data.bio ? sanitizePlainText(parsed.data.bio, 2000) : null,
        education: parsed.data.education ? sanitizePlainText(parsed.data.education, 240) : null,
        career_goals: parsed.data.career_goals
          ? sanitizePlainText(parsed.data.career_goals, 800)
          : null,
        target_role: parsed.data.target_role
          ? sanitizePlainText(parsed.data.target_role, 120)
          : null,
        github_url: parsed.data.github_url || null,
        portfolio_url: parsed.data.portfolio_url || null,
        resume_url: parsed.data.resume_url || null,
        interests: parsed.data.interests ?? [],
        skills: parsed.data.skills ?? [],
        ...(parsed.data.experience ? { experience: parsed.data.experience } : {}),
        ...(parsed.data.certifications ? { certifications: parsed.data.certifications } : {}),
        profile_visibility: parsed.data.profile_visibility ?? 'community',
        updated_at: new Date().toISOString(),
      })
      .eq('id', ctx.userId);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAuditEvent({
    actorId: ctx.userId,
    actorRole: ctx.role,
    action: 'profile.updated',
    entityType: ctx.role === 'company' ? 'company_profile' : 'profile',
    entityId: ctx.userId,
  });

  return NextResponse.json({ ok: true });
}
