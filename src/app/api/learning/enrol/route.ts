import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { ensureCatalogTopicsSynced } from '@/lib/learning/sync-path';

const enrolSchema = z.object({
  pathSlug: z.string().min(1),
  existingKnowledge: z.string().max(1000).optional(),
  previousExperience: z.string().max(1000).optional(),
  learningObjectives: z.string().max(1000).optional(),
  currentProficiency: z.enum(['Complete Beginner', 'Some Basics', 'Intermediate', 'Advancing']),
  availableStudyHoursPerWeek: z.number().int().min(1).max(60),
  preferredLanguage: z.string().min(2).max(40),
  targetCompletionWeeks: z.number().int().min(1).max(52),
  learningMode: z.enum(['guided', 'balanced', 'accelerated']),
});

const paceSchema = z.object({
  enrolmentId: z.string().uuid(),
  learningMode: z.enum(['guided', 'balanced', 'accelerated']),
});

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = enrolSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid assessment fields.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  let { data: pathRow } = await supabase
    .from('learning_paths')
    .select('id')
    .eq('slug', parsed.data.pathSlug)
    .maybeSingle();

  if (!pathRow) {
    const synced = await ensureCatalogTopicsSynced(parsed.data.pathSlug);
    if (synced.pathId) pathRow = { id: synced.pathId };
  }

  if (!pathRow) {
    return NextResponse.json(
      {
        error:
          'Learning path not yet seeded in database. Run supabase/migrations/0002_seed_data.sql in your Supabase SQL editor.',
      },
      { status: 404 }
    );
  }

  const startIdx =
    parsed.data.currentProficiency === 'Intermediate' ||
    parsed.data.currentProficiency === 'Advancing'
      ? 1
      : 0;

  const { data: enrolment, error } = await supabase
    .from('user_enrolments')
    .upsert(
      {
        user_id: ctx.userId,
        path_id: pathRow.id,
        existing_knowledge: parsed.data.existingKnowledge
          ? sanitizePlainText(parsed.data.existingKnowledge, 1000)
          : null,
        previous_experience: parsed.data.previousExperience
          ? sanitizePlainText(parsed.data.previousExperience, 1000)
          : null,
        learning_objectives: parsed.data.learningObjectives
          ? sanitizePlainText(parsed.data.learningObjectives, 1000)
          : null,
        current_proficiency: parsed.data.currentProficiency,
        available_study_hours_per_week: parsed.data.availableStudyHoursPerWeek,
        preferred_language: parsed.data.preferredLanguage,
        target_completion_weeks: parsed.data.targetCompletionWeeks,
        learning_mode: parsed.data.learningMode,
        recommended_start_module_index: startIdx,
        status: 'active',
      },
      { onConflict: 'user_id,path_id' }
    )
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true, enrolment });
}

export async function PATCH(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = paceSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid learning mode update.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { error } = await supabase
    .from('user_enrolments')
    .update({ learning_mode: parsed.data.learningMode })
    .eq('id', parsed.data.enrolmentId)
    .eq('user_id', ctx.userId);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
