import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const triggerSchema = z.object({
  forceTest: z.boolean().optional(),
  dailyTargetMinutes: z.number().int().min(15).max(360).optional(),
});

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ enabled: false });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ enabled: false });

  const [schedRes, settingsRes, enrolRes] = await Promise.all([
    supabase
      .from('study_schedules')
      .select('daily_target_minutes, preferred_days, reminder_time, streak_count')
      .eq('user_id', ctx.userId)
      .maybeSingle(),
    supabase
      .from('account_settings')
      .select('learning_reminders, learning_mode, reminder_time')
      .eq('user_id', ctx.userId)
      .maybeSingle(),
    supabase
      .from('user_enrolments')
      .select('progress_percent, learning_paths(title, estimated_hours)')
      .eq('user_id', ctx.userId)
      .eq('status', 'active'),
  ]);

  const remainingHours = (enrolRes.data ?? []).reduce((sum, row) => {
    const lp = row.learning_paths as unknown as { estimated_hours?: number } | null;
    const totalHrs = lp?.estimated_hours ?? 40;
    const pct = row.progress_percent ?? 0;
    return sum + Math.max(0, totalHrs * (1 - pct / 100));
  }, 0);

  return NextResponse.json({
    enabled: settingsRes.data?.learning_reminders ?? true,
    learningMode: settingsRes.data?.learning_mode ?? 'balanced',
    dailyTargetMinutes: schedRes.data?.daily_target_minutes ?? 60,
    preferredDays: schedRes.data?.preferred_days ?? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    reminderTime: schedRes.data?.reminder_time || settingsRes.data?.reminder_time || '19:00',
    streakCount: schedRes.data?.streak_count ?? 0,
    remainingRoadmapHours: Math.round(remainingHours * 10) / 10,
  });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const parsed = triggerSchema.safeParse(await req.json().catch(() => ({})));
  const forceTest = parsed.success ? Boolean(parsed.data.forceTest) : false;

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const todayPrefix = new Date().toISOString().slice(0, 10);
  if (!forceTest) {
    const { count } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', ctx.userId)
      .eq('category', 'learning')
      .gte('created_at', `${todayPrefix}T00:00:00.000Z`);

    if ((count ?? 0) > 0) {
      return NextResponse.json({ ok: true, alreadySentToday: true });
    }
  }

  const targetMins = parsed.success && parsed.data.dailyTargetMinutes
    ? parsed.data.dailyTargetMinutes
    : 60;
  const hrsLabel = (targetMins / 60).toFixed(1).replace(/\.0$/, '');

  const { error } = await supabase.from('notifications').insert({
    user_id: ctx.userId,
    category: 'learning',
    title: forceTest
      ? 'Test Study Alarm & Reminder'
      : 'Daily Study Alarm — Time to Learn!',
    body: `Your daily roadmap target is ${hrsLabel} hr(s) (${targetMins} mins). Open your Study Timer to log today's progress and keep your streak alive.`,
    link_url: '/learning',
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
