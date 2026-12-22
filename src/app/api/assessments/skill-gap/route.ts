import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { callConfiguredAi } from '@/lib/ai/provider';
import { extractJsonFromAiResponse } from '@/lib/ai/json-helper';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';
import {
  CAREER_FRAMEWORKS,
  computeEvidenceReadiness,
  type EvaluatedSkillItem,
} from '@/lib/assessments/career-frameworks';
import { evaluateAndAwardUserRecognition } from '@/lib/achievements/engine';

const runSchema = z.object({
  targetRole: z.string().min(2).max(100),
});

const reviewRequestSchema = z.object({
  assessmentId: z.string().uuid(),
});

const aiSkillGapSchema = z.object({
  overallSummary: z.string().min(15).max(2000),
  evidenceWarnings: z.array(z.string().max(350)).max(10),
  skills: z
    .array(
      z.object({
        skill: z.string().min(1).max(80),
        score: z.number().min(0).max(100).nullable(),
        category: z.enum([
          'Demonstrated',
          'Partially Demonstrated',
          'Not Yet Demonstrated',
          'Needs Further Verification',
        ]),
        confidence: z.enum(['high', 'medium', 'low', 'none']),
        supportingProjects: z
          .array(
            z.object({
              projectId: z.string(),
              title: z.string(),
              evidenceFound: z.string().max(400),
            })
          )
          .max(10),
        reason: z.string().min(5).max(700),
        missingEvidence: z.array(z.string().max(300)).max(6),
        improvementAreas: z.array(z.string().max(300)).max(6),
        nextAction: z.string().min(5).max(400),
      })
    )
    .min(3)
    .max(20),
});

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const [careerRes, projectsRes, legacyRes, progRes] = await Promise.all([
    supabase
      .from('career_skill_assessments')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('portfolio_projects')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('skill_assessments')
      .select('*, learning_paths(title)')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('learning_progress')
      .select('id, learning_topics(title)')
      .eq('user_id', ctx.userId)
      .eq('completed', true),
  ]);

  const completedTopics = ((progRes.data ?? []) as unknown as { learning_topics: { title: string } | null }[])
    .map((p) => p.learning_topics?.title)
    .filter((t): t is string => Boolean(t));

  return NextResponse.json({
    careerAssessments: careerRes.error ? [] : careerRes.data ?? [],
    portfolioProjects: projectsRes.error ? [] : projectsRes.data ?? [],
    legacyAssessments: legacyRes.data ?? [],
    completedTopics,
    reportedSkills: ctx.profile?.skills ?? [],
    verifiedSkills: ctx.profile?.verified_skills ?? [],
    migrationRequired: careerRes.error?.code === '42P01' || projectsRes.error?.code === '42P01',
    roles: Object.keys(CAREER_FRAMEWORKS),
  });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'assessments:skill-gap'), 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded. Please wait briefly.' }, { status: 429 });
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = runSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Select a valid target career role.' }, { status: 400 });
  }

  const framework =
    CAREER_FRAMEWORKS[parsed.data.targetRole] || CAREER_FRAMEWORKS['AI Engineer'];

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const [portfolioRes, finalRes, assignRes, progRes] = await Promise.all([
    supabase
      .from('portfolio_projects')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('final_projects')
      .select('id, title, description, github_url, tech_stack, explanation, status, learning_paths(title)')
      .eq('user_id', ctx.userId)
      .order('submitted_at', { ascending: false }),
    supabase
      .from('assignment_submissions')
      .select('id, github_url, written_explanation, status, assignments(title)')
      .eq('user_id', ctx.userId)
      .order('submitted_at', { ascending: false })
      .limit(10),
    supabase
      .from('learning_progress')
      .select('id, learning_topics(title)')
      .eq('user_id', ctx.userId)
      .eq('completed', true),
  ]);

  if (portfolioRes.error?.code === '42P01') {
    return NextResponse.json(
      {
        error:
          'Database upgrade needed: run supabase/migrations/0005_core_features_upgrade.sql in Supabase SQL Editor.',
      },
      { status: 400 }
    );
  }

  const portfolioProjects = (portfolioRes.data ?? []) as {
    id: string;
    title: string;
    target_role: string;
    description: string;
    technologies: string[];
    github_url: string | null;
    live_url: string | null;
    documentation_text: string;
    evaluation_status: string;
    repo_inspection: Record<string, unknown>;
    live_url_check: Record<string, unknown>;
    ai_evaluation: Record<string, unknown> | null;
    uploaded_files: { fileName: string; extractedSnippet: string | null }[];
  }[];

  const finalProjects = (finalRes.data ?? []) as unknown as {
    id: string;
    title: string;
    description: string;
    github_url: string | null;
    tech_stack: string[];
    explanation: string;
    status: string;
  }[];

  // Scenario 5 guard: Never fabricate skill scores when the learner has NO submitted projects!
  if (portfolioProjects.length === 0 && finalProjects.length === 0) {
    return NextResponse.json(
      {
        ok: false,
        noProjects: true,
        error:
          'No submitted projects found yet. Submit at least one project (GitHub repository, documentation, or project files) so the AI can analyse real evidence.',
      },
      { status: 400 }
    );
  }

  const completedTopicTitles = ((progRes.data ?? []) as unknown as { learning_topics: { title: string } | null }[])
    .map((r) => r.learning_topics?.title)
    .filter((t): t is string => Boolean(t));

  const previousAssessmentsRes = await supabase
    .from('career_skill_assessments')
    .select('id, readiness_score, skill_breakdown, created_at')
    .eq('user_id', ctx.userId)
    .eq('target_role', framework.role)
    .order('created_at', { ascending: false })
    .limit(1);

  const previousAssessment = previousAssessmentsRes.data?.[0] ?? null;

  const projectEvidenceBlocks = portfolioProjects.map((p, idx) => {
    const repo = p.repo_inspection as {
      status?: string;
      languages?: Record<string, number>;
      dependencyFilesFound?: string[];
      testFilesFound?: string[];
      readmeExcerpt?: string;
      failureReason?: string;
    };
    const fileSnippets = (p.uploaded_files || [])
      .map((f) => `${f.fileName}: ${(f.extractedSnippet || '[visual/binary asset]').slice(0, 700)}`)
      .join(' | ');

    return [
      `Project #${idx + 1} [ID: ${p.id}] Title: "${p.title}"`,
      `Evaluation Status: ${p.evaluation_status}`,
      `Declared Technologies: ${(p.technologies || []).join(', ') || 'None'}`,
      `GitHub Repo Status: ${repo?.status || 'not_provided'} ${
        repo?.status === 'accessible'
          ? `| Languages: ${JSON.stringify(repo.languages || {})} | Deps: ${(repo.dependencyFilesFound || []).join(', ')} | Tests: ${repo.testFilesFound?.length ?? 0} | README: ${(repo.readmeExcerpt || '').slice(0, 800)}`
          : repo?.failureReason || ''
      }`,
      `Uploaded Files Evidence: ${fileSnippets || 'None'}`,
      `Documentation: ${(p.documentation_text || '').slice(0, 800) || 'None'}`,
      `Per-Project AI Findings: ${p.ai_evaluation ? JSON.stringify(p.ai_evaluation).slice(0, 1400) : 'Not evaluated'}`,
    ].join('\n');
  });

  const capstoneBlocks = finalProjects.map(
    (fp, i) =>
      `Capstone #${i + 1} [ID: ${fp.id}] Title: "${fp.title}" (Status: ${fp.status}) | Tech: ${(fp.tech_stack || []).join(', ')} | GitHub: ${fp.github_url || 'None'} | Explanation: ${fp.explanation.slice(0, 600)}`
  );

  const systemPrompt = [
    'You are LYCANOR’s Career Skill-Gap Evidence Synthesizer.',
    `Compare ALL submitted project evidence cleanly against EVERY required skill for "${framework.role}":`,
    framework.requiredSkills.map((s) => `- ${s.name}: ${s.evaluationFocus}`).join('\n'),
    '\nTRANSPARENT SCORING & EVIDENCE RULES:',
    '1. Evaluate EVERY required skill listed above cleanly in your JSON output.',
    '2. Evidence Categories & Scoring:',
    '   - "Demonstrated" (score 65-100): Strong inspectable code, architecture, tests, or documentation in one or more projects proves practical implementation.',
    '   - "Partially Demonstrated" (score 25-64): Some real evidence or foundational code exists, but depth, complexity, testing, or edge cases are incomplete.',
    '   - "Needs Further Verification" (score MUST be null): User claimed a technology or submitted a private/inaccessible repo or description-only project without readable code/files.',
    '   - "Not Yet Demonstrated" (score MUST be null): Zero project evidence addresses this skill yet. NEVER assign 0 or fabricate scores for missing skills!',
    '3. Multi-project deduplication: Combine evidence across projects so multiple distinct projects demonstrating broader capability increase score/confidence reasonably, without double-counting identical work.',
    '4. Self-reported profile skills are NOT project proof — mention if a skill is self-reported but unproven in projects.',
    '5. Never pretend to read private/inaccessible repositories.',
    'Return STRICT JSON: {"overallSummary":string,"evidenceWarnings":string[],"skills":[{"skill":string,"score":number|null,"category":"Demonstrated"|"Partially Demonstrated"|"Not Yet Demonstrated"|"Needs Further Verification","confidence":"high"|"medium"|"low"|"none","supportingProjects":[{"projectId":string,"title":string,"evidenceFound":string}],"reason":string,"missingEvidence":string[],"improvementAreas":string[],"nextAction":string}]}',
  ].join('\n');

  const userPrompt = [
    `Target Role: ${framework.role}`,
    `Self-Reported Profile Skills (NOT verified by themselves): ${(ctx.profile?.skills ?? []).join(', ') || 'None'}`,
    `Admin-Verified Skills: ${(ctx.profile?.verified_skills ?? []).join(', ') || 'None'}`,
    `Completed Roadmap Topics (${completedTopicTitles.length}): ${completedTopicTitles.slice(0, 20).join(', ') || 'None'}`,
    `Stage-Wise Assignments Submitted: ${(assignRes.data ?? []).length}`,
    previousAssessment
      ? `Previous Assessment Date: ${previousAssessment.created_at} (previous readiness: ${previousAssessment.readiness_score ?? 'N/A'})`
      : 'First Career Skill-Gap Evaluation for this role.',
    '\n=== PORTFOLIO PROJECT EVIDENCE ===',
    projectEvidenceBlocks.join('\n\n') || 'None',
    '\n=== FINAL CAPSTONE SUBMISSIONS ===',
    capstoneBlocks.join('\n\n') || 'None',
  ].join('\n');

  const aiRes = await callConfiguredAi({
    userId: ctx.userId,
    feature: 'skill_eval',
    jsonMode: true,
    maxTokens: 3500,
    systemPrompt,
    userPrompt,
  });

  if (!aiRes.ok || !aiRes.content) {
    return NextResponse.json(
      {
        ok: false,
        configured: aiRes.configured,
        error: aiRes.error || 'AI Skill-Gap Evaluation failed.',
      },
      { status: aiRes.configured ? 502 : 503 }
    );
  }

  let validated: z.infer<typeof aiSkillGapSchema>;
  try {
    const rawJson = extractJsonFromAiResponse(aiRes.content);
    const check = aiSkillGapSchema.safeParse(rawJson);
    if (!check.success) {
      return NextResponse.json(
        {
          ok: false,
          error: `Invalid structured skill-gap output from AI (${check.error.issues[0]?.path.join('.')}). Please retry.`,
        },
        { status: 502 }
      );
    }
    validated = check.data;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'AI did not return valid JSON skill-gap analysis.' },
      { status: 502 }
    );
  }

  // Align strictly with career framework skill list & bind roadmap recommendations cleanly
  const reportedLower = new Set((ctx.profile?.skills ?? []).map((s) => s.toLowerCase()));
  const aiBySkill = new Map(validated.skills.map((s) => [s.skill.toLowerCase(), s]));

  const hasAnyCodeBackedProject = portfolioProjects.some((p) => p.evaluation_status === 'evaluated');

  const skillBreakdown: EvaluatedSkillItem[] = framework.requiredSkills.map((spec) => {
    const matched =
      aiBySkill.get(spec.name.toLowerCase()) ??
      validated.skills.find(
        (s) =>
          s.skill.toLowerCase().includes(spec.name.toLowerCase()) ||
          spec.name.toLowerCase().includes(s.skill.toLowerCase())
      );

    let category = matched?.category ?? 'Not Yet Demonstrated';
    let score = matched?.score ?? null;
    let confidence = matched?.confidence ?? 'none';

    if (!hasAnyCodeBackedProject && category === 'Demonstrated') {
      category = 'Needs Further Verification';
      score = null;
      confidence = 'low';
    }

    if (category === 'Not Yet Demonstrated' || category === 'Needs Further Verification') {
      score = null;
    } else if (typeof score === 'number') {
      score = Math.max(1, Math.min(100, Math.round(score)));
    }

    return {
      skill: spec.name,
      score,
      category,
      confidence,
      supportingProjects: matched?.supportingProjects ?? [],
      reportedOnly:
        reportedLower.has(spec.name.toLowerCase()) &&
        (category === 'Not Yet Demonstrated' || category === 'Needs Further Verification'),
      reason:
        matched?.reason ||
        'No inspectable project evidence evaluated this competency yet.',
      missingEvidence: matched?.missingEvidence ?? [`Submit a project demonstrating ${spec.name}`],
      improvementAreas: matched?.improvementAreas ?? [],
      nextAction:
        matched?.nextAction ||
        `Study "${spec.roadmapTopicHint}" and build a verifiable project component.`,
      recommendedRoadmapTopic: {
        slug: spec.roadmapSlug,
        title: spec.roadmapTopicHint,
      },
    };
  });

  const readiness = computeEvidenceReadiness(skillBreakdown);

  const recommendations = skillBreakdown
    .filter((s) => s.category !== 'Demonstrated')
    .map((s) => ({
      skill: s.skill,
      priority:
        s.category === 'Partially Demonstrated'
          ? 'Deepen & Verify'
          : s.category === 'Needs Further Verification'
          ? 'Supply Code / Docs Evidence'
          : 'Learn & Build',
      action: s.nextAction,
      roadmapSlug: s.recommendedRoadmapTopic?.slug || framework.roadmapSlug,
      topicTitle: s.recommendedRoadmapTopic?.title || framework.role,
    }));

  const warnings = [...validated.evidenceWarnings];
  const inaccessibleRepos = portfolioProjects.filter((p) => {
    const st = (p.repo_inspection as { status?: string })?.status;
    return st && st !== 'accessible' && st !== 'not_provided';
  });
  if (inaccessibleRepos.length > 0) {
    warnings.push(
      `${inaccessibleRepos.length} submitted project(s) had inaccessible or private GitHub repositories (${inaccessibleRepos
        .map((p) => p.title)
        .join(', ')}). Upload source files directly to inspect their code.`
    );
  }

  const { data: saved, error: dbErr } = await supabase
    .from('career_skill_assessments')
    .insert({
      user_id: ctx.userId,
      target_role: framework.role,
      roadmap_slug: framework.roadmapSlug,
      readiness_score: readiness.readinessScore,
      sufficient_evidence: readiness.sufficientEvidence,
      projects_analyzed_ids: portfolioProjects.map((p) => p.id),
      skill_breakdown: skillBreakdown,
      overall_summary: validated.overallSummary,
      methodology_note: readiness.methodologyNote,
      evidence_warnings: Array.from(new Set(warnings)),
      recommendations,
      ai_provider: aiRes.provider,
    })
    .select('*')
    .single();

  if (dbErr) {
    return NextResponse.json({ error: dbErr.message }, { status: 400 });
  }

  const recognition = await evaluateAndAwardUserRecognition(ctx.userId);

  return NextResponse.json({ ok: true, assessment: saved, recognition });
}

export async function PATCH(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const parsed = reviewRequestSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid assessment ID.' }, { status: 400 });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { error } = await supabase
    .from('career_skill_assessments')
    .update({ review_requested: true })
    .eq('id', parsed.data.assessmentId)
    .eq('user_id', ctx.userId);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
