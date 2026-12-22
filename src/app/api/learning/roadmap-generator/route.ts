import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { callConfiguredAi } from '@/lib/ai/provider';
import { extractJsonFromAiResponse } from '@/lib/ai/json-helper';
import { sanitizePlainText } from '@/lib/security/validation';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';
import { ytSearchUrl, type CustomRoadmapLevel } from '@/lib/learning/roadmap-types';
import { evaluateAndAwardUserRecognition } from '@/lib/achievements/engine';

const generateSchema = z.object({
  careerGoal: z.string().min(2).max(120),
  proficiencyLevel: z.enum(['Complete Beginner', 'Some Basics', 'Intermediate', 'Advancing']).default('Complete Beginner'),
  weeklyHours: z.number().int().min(1).max(60).default(8),
  learningMode: z.enum(['guided', 'balanced', 'accelerated']).default('balanced'),
  preferredLanguage: z.string().min(2).max(40).default('English'),
  focusNotes: z.string().max(600).optional(),
});

const aiRoadmapOutputSchema = z.object({
  title: z.string().min(5).max(180),
  overview: z.string().min(20).max(1500),
  estimatedHours: z.number().min(10).max(600),
  levels: z
    .array(
      z.object({
        levelNumber: z.number().int().min(1).max(12),
        levelTitle: z.string().min(3).max(140),
        levelGoal: z.string().min(5).max(400),
        topics: z
          .array(
            z.object({
              title: z.string().min(3).max(140),
              explanation: z.string().min(15).max(1200),
              subtopics: z.array(z.string().min(2).max(140)).min(2).max(10),
              learningObjectives: z.array(z.string().min(3).max(200)).min(1).max(6),
              recommendedResources: z
                .array(
                  z.object({
                    title: z.string().min(2).max(140),
                    url: z.string().url(),
                    kind: z.enum(['documentation', 'article', 'course']).default('documentation'),
                  })
                )
                .min(1)
                .max(4),
              youtubeSearchQueries: z.array(z.string().min(3).max(140)).min(1).max(3),
              practicalExercises: z.array(z.string().min(5).max(280)).min(1).max(4),
              miniProjectSuggestion: z.string().min(5).max(300),
              estimatedMinutes: z.number().int().min(20).max(360),
            })
          )
          .min(2)
          .max(10),
      })
    )
    .min(3)
    .max(8),
});

const patchSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('toggle_topic'),
    roadmapId: z.string().uuid(),
    topicKey: z.string().min(2).max(40),
    completed: z.boolean(),
  }),
  z.object({
    action: z.literal('set_mode'),
    roadmapId: z.string().uuid(),
    learningMode: z.enum(['guided', 'balanced', 'accelerated']),
  }),
]);

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { data, error } = await supabase
    .from('custom_learning_roadmaps')
    .select('*')
    .eq('user_id', ctx.userId)
    .order('updated_at', { ascending: false });

  if (error) {
    return NextResponse.json({ roadmaps: [], migrationRequired: error.code === '42P01' });
  }

  return NextResponse.json({ roadmaps: data ?? [], migrationRequired: false });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'learning:roadmap-ai'), 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Please wait a moment before generating another roadmap.' },
      { status: 429 }
    );
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = generateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Enter a valid career goal (2–120 chars).' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const careerGoal = sanitizePlainText(parsed.data.careerGoal, 120);
  const focusNotes = parsed.data.focusNotes
    ? sanitizePlainText(parsed.data.focusNotes, 600)
    : 'None';

  const systemPrompt = [
    'You are LYCANOR’s Senior Curriculum Architect.',
    'Design a genuine, progressive, beginner-to-advanced topic-wise learning roadmap tailored strictly to the learner’s career goal.',
    'Organise it into 5 or 6 progressive Levels (e.g., Level 1 Foundations -> Level 2 Math/Core Theory -> Level 3 Data/Tooling -> Level 4 Core Specialization -> Level 5 Advanced Systems -> Level 6 Real-World Implementation & Deployment).',
    'NEVER output generic filler titles like "Core Concepts of X". Every topic must list concrete technical subtopics, clear explanations of what the learner studies, real official documentation URLs (only well-known https documentation URLs you are certain exist such as docs.python.org, developer.mozilla.org, react.dev, pytorch.org, scikit-learn.org, pandas.pydata.org, postgresql.org, kubernetes.io, owasp.org, fastapi.tiangolo.com, cloud.google.com, figma.com), realistic YouTube search phrases, concrete hands-on exercises, and a meaningful mini-project.',
    `Write clear educational explanations in ${sanitizePlainText(parsed.data.preferredLanguage, 40)}.`,
    'Return ONLY valid JSON matching this structure: {"title":string,"overview":string,"estimatedHours":number,"levels":[{"levelNumber":number,"levelTitle":string,"levelGoal":string,"topics":[{"title":string,"explanation":string,"subtopics":string[],"learningObjectives":string[],"recommendedResources":[{"title":string,"url":string,"kind":"documentation"|"article"|"course"}],"youtubeSearchQueries":string[],"practicalExercises":string[],"miniProjectSuggestion":string,"estimatedMinutes":number}]}]}',
  ].join(' ');

  const userPrompt = [
    `Career Goal / Target Skill: ${careerGoal}`,
    `Current Proficiency: ${parsed.data.proficiencyLevel}`,
    `Weekly Study Commitment: ${parsed.data.weeklyHours} hours/week (${parsed.data.learningMode} pace)`,
    `Additional Learner Notes: ${focusNotes}`,
  ].join('\n');

  const aiRes = await callConfiguredAi({
    userId: ctx.userId,
    feature: 'lyca',
    jsonMode: true,
    maxTokens: 3800,
    systemPrompt,
    userPrompt,
  });

  if (!aiRes.ok || !aiRes.content) {
    return NextResponse.json(
      {
        ok: false,
        configured: aiRes.configured,
        error: aiRes.error || 'Could not generate career roadmap from AI service.',
      },
      { status: aiRes.configured ? 502 : 503 }
    );
  }

  let validated: z.infer<typeof aiRoadmapOutputSchema>;
  try {
    const rawJson = extractJsonFromAiResponse(aiRes.content);
    const check = aiRoadmapOutputSchema.safeParse(rawJson);
    if (!check.success) {
      return NextResponse.json(
        {
          ok: false,
          error: `AI returned an incomplete roadmap structure (${check.error.issues[0]?.path.join('.')}). Please retry.`,
        },
        { status: 502 }
      );
    }
    validated = check.data;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'AI did not return parseable JSON roadmap output.' },
      { status: 502 }
    );
  }

  const levels: CustomRoadmapLevel[] = validated.levels.map((lvl, lIdx) => ({
    levelNumber: lIdx + 1,
    levelTitle: sanitizePlainText(lvl.levelTitle, 140),
    levelGoal: sanitizePlainText(lvl.levelGoal, 400),
    topics: lvl.topics.map((t, tIdx) => ({
      key: `l${lIdx + 1}-t${tIdx + 1}`,
      title: sanitizePlainText(t.title, 140),
      explanation: sanitizePlainText(t.explanation, 1200),
      subtopics: t.subtopics.map((s) => sanitizePlainText(s, 140)),
      learningObjectives: t.learningObjectives.map((o) => sanitizePlainText(o, 200)),
      recommendedResources: t.recommendedResources.map((r) => ({
        title: sanitizePlainText(r.title, 140),
        url: r.url,
        kind: r.kind,
      })),
      youtubeLinks: t.youtubeSearchQueries.map((q) => ({
        title: sanitizePlainText(q, 140),
        channel: 'YouTube Learning',
        url: ytSearchUrl(q),
      })),
      practicalExercises: t.practicalExercises.map((ex) => sanitizePlainText(ex, 280)),
      miniProjectSuggestion: sanitizePlainText(t.miniProjectSuggestion, 300),
      estimatedMinutes: t.estimatedMinutes,
    })),
  }));

  const slugBase = careerGoal
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const { data: saved, error: dbErr } = await supabase
    .from('custom_learning_roadmaps')
    .insert({
      user_id: ctx.userId,
      career_goal: careerGoal,
      slug: `${slugBase || 'custom'}-${Date.now().toString().slice(-5)}`,
      title: sanitizePlainText(validated.title, 180),
      overview: sanitizePlainText(validated.overview, 1500),
      proficiency_level: parsed.data.proficiencyLevel,
      estimated_hours: Math.round(validated.estimatedHours),
      learning_mode: parsed.data.learningMode,
      levels,
      completed_topic_keys: [],
      progress_percent: 0,
      generation_source: 'ai_validated',
    })
    .select('*')
    .single();

  if (dbErr) {
    return NextResponse.json(
      {
        error:
          dbErr.code === '42P01'
            ? 'Database table missing: run supabase/migrations/0005_core_features_upgrade.sql in Supabase SQL Editor.'
            : dbErr.message,
      },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, roadmap: saved });
}

export async function PATCH(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid roadmap update.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { data: row } = await supabase
    .from('custom_learning_roadmaps')
    .select('id, levels, completed_topic_keys')
    .eq('id', parsed.data.roadmapId)
    .eq('user_id', ctx.userId)
    .maybeSingle();

  if (!row) return NextResponse.json({ error: 'Roadmap not found.' }, { status: 404 });

  if (parsed.data.action === 'set_mode') {
    const { error } = await supabase
      .from('custom_learning_roadmaps')
      .update({ learning_mode: parsed.data.learningMode, updated_at: new Date().toISOString() })
      .eq('id', row.id)
      .eq('user_id', ctx.userId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  const levels = (row.levels as CustomRoadmapLevel[]) ?? [];
  const allKeys = levels.flatMap((l) => l.topics.map((t) => t.key));
  const currentSet = new Set<string>(Array.isArray(row.completed_topic_keys) ? row.completed_topic_keys : []);

  if (parsed.data.completed) {
    currentSet.add(parsed.data.topicKey);
  } else {
    currentSet.delete(parsed.data.topicKey);
  }

  const nextKeys = Array.from(currentSet).filter((k) => allKeys.includes(k));
  const progressPercent =
    allKeys.length > 0 ? Math.min(100, Math.round((nextKeys.length / allKeys.length) * 100)) : 0;

  const { error } = await supabase
    .from('custom_learning_roadmaps')
    .update({
      completed_topic_keys: nextKeys,
      last_topic_key: parsed.data.topicKey,
      progress_percent: progressPercent,
      updated_at: new Date().toISOString(),
    })
    .eq('id', row.id)
    .eq('user_id', ctx.userId);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const recognition = parsed.data.completed
    ? await evaluateAndAwardUserRecognition(ctx.userId)
    : null;

  return NextResponse.json({
    ok: true,
    completedTopicKeys: nextKeys,
    progressPercent,
    recognition,
  });
}

export async function DELETE(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing roadmap ID.' }, { status: 400 });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { error } = await supabase
    .from('custom_learning_roadmaps')
    .delete()
    .eq('id', id)
    .eq('user_id', ctx.userId);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
