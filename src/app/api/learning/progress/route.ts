import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { evaluateAndAwardUserRecognition } from '@/lib/achievements/engine';

const progressSchema = z.object({
  enrolmentId: z.string().uuid(),
  pathId: z.string().uuid(),
  topicId: z.string().uuid(),
  completed: z.boolean(),
});

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const parsed = progressSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid progress payload.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { error } = await supabase.from('learning_progress').upsert(
    {
      user_id: ctx.userId,
      enrolment_id: parsed.data.enrolmentId,
      topic_id: parsed.data.topicId,
      completed: parsed.data.completed,
      completed_at: parsed.data.completed ? new Date().toISOString() : null,
    },
    { onConflict: 'user_id,topic_id' }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // Recompute progress percentage across topics in this path
  const { data: modules } = await supabase
    .from('learning_modules')
    .select('id, learning_topics(id)')
    .eq('path_id', parsed.data.pathId);

  const totalTopics = (modules ?? []).reduce(
    (sum, m) => sum + ((m.learning_topics as { id: string }[] | null)?.length ?? 0),
    0
  );

  const { count: completedCount } = await supabase
    .from('learning_progress')
    .select('id', { count: 'exact', head: true })
    .eq('enrolment_id', parsed.data.enrolmentId)
    .eq('completed', true);

  const progressPercent =
    totalTopics > 0 ? Math.min(100, Math.round(((completedCount ?? 0) / totalTopics) * 100)) : 0;

  await supabase
    .from('user_enrolments')
    .update({
      progress_percent: progressPercent,
      status: progressPercent === 100 ? 'completed' : 'active',
      completed_at: progressPercent === 100 ? new Date().toISOString() : null,
    })
    .eq('id', parsed.data.enrolmentId)
    .eq('user_id', ctx.userId);

  const recognition = parsed.data.completed
    ? await evaluateAndAwardUserRecognition(ctx.userId)
    : null;

  return NextResponse.json({ ok: true, progressPercent, recognition });
}
