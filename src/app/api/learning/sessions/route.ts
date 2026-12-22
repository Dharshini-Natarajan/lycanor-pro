import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { evaluateAndAwardUserRecognition } from '@/lib/achievements/engine';

const sessionSchema = z.object({
  pathId: z.string().uuid().optional().nullable(),
  topicId: z.string().uuid().optional().nullable(),
  durationSeconds: z.number().int().min(10).max(43200),
  notes: z.string().max(1000).optional(),
});

const scheduleSchema = z.object({
  dailyTargetMinutes: z.number().int().min(15).max(360),
  preferredDays: z.array(z.string()).min(1).max(7),
  reminderTime: z.string().min(4).max(10),
  learningReminders: z.boolean().optional(),
});

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const [sessionsRes, schedRes, settingsRes] = await Promise.all([
    supabase
      .from('study_sessions')
      .select('id, started_at, ended_at, duration_seconds, notes, learning_paths(title)')
      .eq('user_id', ctx.userId)
      .order('started_at', { ascending: false })
      .limit(20),
    supabase
      .from('study_schedules')
      .select('*')
      .eq('user_id', ctx.userId)
      .maybeSingle(),
    supabase
      .from('account_settings')
      .select('learning_reminders, learning_mode')
      .eq('user_id', ctx.userId)
      .maybeSingle(),
  ]);

  return NextResponse.json({
    sessions: sessionsRes.data ?? [],
    learningReminders: settingsRes.data?.learning_reminders ?? true,
    learningMode: settingsRes.data?.learning_mode ?? 'balanced',
    schedule: schedRes.data ?? {
      daily_target_minutes: 60,
      preferred_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      reminder_time: '19:00',
      streak_count: 0,
    },
  });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const parsed = sessionSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Study session must be at least 10 seconds.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const now = new Date();
  const startedAt = new Date(now.getTime() - parsed.data.durationSeconds * 1000);

  const { error } = await supabase.from('study_sessions').insert({
    user_id: ctx.userId,
    path_id: parsed.data.pathId ?? null,
    topic_id: parsed.data.topicId ?? null,
    started_at: startedAt.toISOString(),
    ended_at: now.toISOString(),
    duration_seconds: parsed.data.durationSeconds,
    notes: parsed.data.notes ? sanitizePlainText(parsed.data.notes, 1000) : null,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // Update study streak
  const today = now.toISOString().slice(0, 10);
  const { data: sched } = await supabase
    .from('study_schedules')
    .select('streak_count, last_study_date')
    .eq('user_id', ctx.userId)
    .maybeSingle();

  let newStreak = 1;
  if (sched?.last_study_date === today) {
    newStreak = sched.streak_count || 1;
  } else if (sched?.last_study_date) {
    const yesterday = new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10);
    newStreak = sched.last_study_date === yesterday ? (sched.streak_count || 0) + 1 : 1;
  }

  await supabase.from('study_schedules').upsert(
    {
      user_id: ctx.userId,
      streak_count: newStreak,
      last_study_date: today,
      updated_at: now.toISOString(),
    },
    { onConflict: 'user_id' }
  );

  await evaluateAndAwardUserRecognition(ctx.userId);

  return NextResponse.json({ ok: true, streakCount: newStreak });
}

export async function PATCH(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const parsed = scheduleSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid schedule settings.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { error } = await supabase.from('study_schedules').upsert(
    {
      user_id: ctx.userId,
      daily_target_minutes: parsed.data.dailyTargetMinutes,
      preferred_days: parsed.data.preferredDays,
      reminder_time: parsed.data.reminderTime,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await supabase.from('account_settings').upsert(
    {
      user_id: ctx.userId,
      daily_study_target_minutes: parsed.data.dailyTargetMinutes,
      reminder_time: parsed.data.reminderTime,
      ...(typeof parsed.data.learningReminders === 'boolean'
        ? { learning_reminders: parsed.data.learningReminders }
        : {}),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  return NextResponse.json({ ok: true });
}
