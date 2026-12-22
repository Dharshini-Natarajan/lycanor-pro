import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { callConfiguredAi } from '@/lib/ai/provider';
import { extractJsonFromAiResponse } from '@/lib/ai/json-helper';
import {
  ALLOWED_IMAGE_MIMES,
  ALLOWED_STUDY_MIMES,
  sanitizeFileName,
  sanitizePlainText,
  verifyFileMagicBytes,
} from '@/lib/security/validation';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';
import { logAuditEvent } from '@/lib/security/audit';
import { CAREER_FRAMEWORKS } from '@/lib/assessments/career-frameworks';
import {
  checkLiveDeploymentUrl,
  extractUploadedEvidenceText,
  inspectGitHubRepository,
  type RepoInspectionResult,
} from '@/lib/assessments/project-evidence';
import { evaluateAndAwardUserRecognition } from '@/lib/achievements/engine';

const ALLOWED_CODE_EXT_RE =
  /\.(py|ts|tsx|js|jsx|json|md|txt|html|css|sql|yml|yaml|java|c|cpp|go|rs|pdf|docx|png|jpg|jpeg|webp)$/i;

const aiProjectEvalSchema = z.object({
  overallVerdict: z.string().min(10).max(1500),
  criteriaEvaluation: z.object({
    technicalUnderstanding: z.object({
      score: z.number().min(0).max(100).nullable(),
      evidenceSummary: z.string().min(5).max(600),
    }),
    practicalImplementation: z.object({
      score: z.number().min(0).max(100).nullable(),
      evidenceSummary: z.string().min(5).max(600),
    }),
    problemSolving: z.object({
      score: z.number().min(0).max(100).nullable(),
      evidenceSummary: z.string().min(5).max(600),
    }),
    projectQuality: z.object({
      score: z.number().min(0).max(100).nullable(),
      evidenceSummary: z.string().min(5).max(600),
    }),
    realWorldApplication: z.object({
      score: z.number().min(0).max(100).nullable(),
      evidenceSummary: z.string().min(5).max(600),
    }),
  }),
  skillsObserved: z
    .array(
      z.object({
        skill: z.string().min(1).max(80),
        category: z.enum(['Demonstrated', 'Partially Demonstrated', 'Needs Further Verification']),
        confidence: z.enum(['high', 'medium', 'low']),
        evidenceFound: z.string().min(5).max(500),
      })
    )
    .max(20),
  strengths: z.array(z.string().max(300)).max(8),
  missingEvidenceToVerify: z.array(z.string().max(300)).max(8),
  honestLimitations: z.string().min(5).max(600),
});

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { data, error } = await supabase
    .from('portfolio_projects')
    .select('*')
    .eq('user_id', ctx.userId)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({
      projects: [],
      migrationRequired: error.code === '42P01',
    });
  }

  return NextResponse.json({ projects: data ?? [], migrationRequired: false });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'assessments:project'), 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many project evaluation requests. Please wait a minute.' },
      { status: 429 }
    );
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: 'Multipart FormData payload expected.' }, { status: 400 });
  }

  const reEvaluateId = String(formData.get('reEvaluateProjectId') || '').trim() || null;
  let existingRow: Record<string, unknown> | null = null;
  if (reEvaluateId) {
    const { data: found } = await supabase
      .from('portfolio_projects')
      .select('*')
      .eq('id', reEvaluateId)
      .eq('user_id', ctx.userId)
      .maybeSingle();
    if (!found) {
      return NextResponse.json({ error: 'Existing project not found.' }, { status: 404 });
    }
    existingRow = found as Record<string, unknown>;
  }

  const targetRoleRaw = String(
    formData.get('targetRole') || existingRow?.target_role || 'AI Engineer'
  );
  const framework = CAREER_FRAMEWORKS[targetRoleRaw] || CAREER_FRAMEWORKS['AI Engineer'];

  const title = sanitizePlainText(
    String(formData.get('title') || existingRow?.title || ''),
    160
  );
  const description = sanitizePlainText(
    String(formData.get('description') || existingRow?.description || ''),
    3500
  );
  const objectives = sanitizePlainText(
    String(formData.get('objectives') || existingRow?.objectives || ''),
    2000
  );
  const techRaw = String(
    formData.get('technologies') ||
      (Array.isArray(existingRow?.technologies) ? (existingRow.technologies as string[]).join(', ') : '')
  );
  const technologies = techRaw
    .split(',')
    .map((s) => sanitizePlainText(s, 50))
    .filter(Boolean)
    .slice(0, 20);

  const githubUrl =
    sanitizePlainText(
      String(formData.get('githubUrl') ?? existingRow?.github_url ?? ''),
      350
    ) || null;
  const liveUrl =
    sanitizePlainText(String(formData.get('liveUrl') ?? existingRow?.live_url ?? ''), 350) || null;
  const documentationText = sanitizePlainText(
    String(formData.get('documentationText') ?? existingRow?.documentation_text ?? ''),
    12000
  );
  const contributionExplanation = sanitizePlainText(
    String(
      formData.get('contributionExplanation') ?? existingRow?.contribution_explanation ?? ''
    ),
    4000
  );

  if (title.length < 3 || description.length < 15) {
    return NextResponse.json(
      { error: 'Provide a project title (3+ chars) and project description (15+ chars).' },
      { status: 400 }
    );
  }

  // Handle uploaded source/doc/screenshot files
  const previousFiles = Array.isArray(existingRow?.uploaded_files)
    ? (existingRow.uploaded_files as {
        fileName: string;
        mimeType: string;
        fileSize: number;
        storagePath: string;
        extractedSnippet: string | null;
      }[])
    : [];

  const uploadedFilesMeta = [...previousFiles];
  const files = formData.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
  for (const file of files.slice(0, 6)) {
    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json({ error: `File "${file.name}" exceeds 15 MB limit.` }, { status: 400 });
    }
    const safeName = sanitizeFileName(file.name);
    if (!ALLOWED_CODE_EXT_RE.test(safeName)) {
      return NextResponse.json(
        { error: `Unsupported project artifact extension for "${safeName}". Upload code (.py/.ts/.js/.sql/.html/.css), docs (.md/.txt/.pdf/.docx), or screenshots.` },
        { status: 400 }
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const bytes = new Uint8Array(buf);
    if (ALLOWED_IMAGE_MIMES.has(file.type) || ALLOWED_STUDY_MIMES.has(file.type)) {
      if (!verifyFileMagicBytes(bytes, file.type)) {
        return NextResponse.json(
          { error: `File "${safeName}" failed binary signature verification.` },
          { status: 400 }
        );
      }
    }

    const storagePath = `${ctx.userId}/portfolio/${Date.now()}-${safeName}`;
    await supabase.storage
      .from('lycanor-assessments')
      .upload(storagePath, bytes, { contentType: file.type || 'text/plain', upsert: false });

    const snippet = await extractUploadedEvidenceText(
      safeName,
      file.type || 'text/plain',
      buf
    );

    uploadedFilesMeta.push({
      fileName: safeName,
      mimeType: file.type || 'text/plain',
      fileSize: file.size,
      storagePath,
      extractedSnippet: snippet,
    });
  }

  // Collect real external evidence (never fabricate inaccessible repo contents)
  const [repoInspection, liveUrlCheck] = await Promise.all([
    inspectGitHubRepository(githubUrl),
    checkLiveDeploymentUrl(liveUrl),
  ]);

  const hasAccessibleRepoEvidence =
    repoInspection.status === 'accessible' &&
    ((repoInspection.sampledFiles?.length ?? 0) > 0 ||
      (repoInspection.readmeExcerpt?.length ?? 0) > 40 ||
      (repoInspection.totalFilesDetected ?? 0) > 0);

  const hasUploadedTextEvidence = uploadedFilesMeta.some(
    (f) => Boolean(f.extractedSnippet && f.extractedSnippet.length > 30)
  );
  const hasDocTextEvidence = documentationText.length >= 80;
  const hasCodeOrDocEvidence =
    hasAccessibleRepoEvidence || hasUploadedTextEvidence || hasDocTextEvidence;

  // Build strict factual evidence brief for AI
  const repoEvidenceText = formatRepoInspectionForAi(repoInspection);
  const liveEvidenceText =
    liveUrlCheck.status === 'reachable'
      ? `Live URL (${liveUrlCheck.url}) returned HTTP ${liveUrlCheck.httpStatus}, page title: "${liveUrlCheck.pageTitle || 'none'}". Note: HTTP reachability proves the endpoint responded, not full runtime correctness.`
      : liveUrlCheck.status === 'not_provided'
      ? 'No live URL provided.'
      : `Live URL (${liveUrlCheck.url}) check failed: ${liveUrlCheck.failureReason}`;

  const fileEvidenceText =
    uploadedFilesMeta.length > 0
      ? uploadedFilesMeta
          .map(
            (f) =>
              `File "${f.fileName}" (${f.mimeType}, ${f.fileSize} bytes):\n${
                f.extractedSnippet ? f.extractedSnippet.slice(0, 2200) : '[Binary image / non-text file stored for human visual inspection]'
              }`
          )
          .join('\n---\n')
      : 'No project files uploaded.';

  const systemPrompt = [
    'You are LYCANOR’s Evidence-Based Technical Project Evaluator.',
    `Evaluate this learner project strictly against the requirements for target role: ${framework.role}.`,
    `Required career skills to watch for: ${framework.requiredSkills.map((s) => `${s.name} (${s.evaluationFocus})`).join('; ')}.`,
    'CRITICAL INTEGRITY RULES:',
    '1. Base scores ONLY on inspectable evidence (sampled repository source code, README, dependencies, test files, uploaded source/docs, or detailed documentation).',
    '2. NEVER pretend to have read an inaccessible or private GitHub repository. If repo inspection failed or no source code was provided, state that explicitly.',
    '3. Do NOT treat listed technologies or promotional project descriptions as proof of skill! Without inspected code/documentation, set criterion scores conservatively (null or low with confidence "low") and set skill category to "Needs Further Verification".',
    '4. Never claim the whole app works completely if tests or runtime could not be verified.',
    '5. Return STRICT JSON: {"overallVerdict":string,"criteriaEvaluation":{"technicalUnderstanding":{"score":number|null,"evidenceSummary":string},"practicalImplementation":{"score":number|null,"evidenceSummary":string},"problemSolving":{"score":number|null,"evidenceSummary":string},"projectQuality":{"score":number|null,"evidenceSummary":string},"realWorldApplication":{"score":number|null,"evidenceSummary":string}},"skillsObserved":[{"skill":string,"category":"Demonstrated"|"Partially Demonstrated"|"Needs Further Verification","confidence":"high"|"medium"|"low","evidenceFound":string}],"strengths":string[],"missingEvidenceToVerify":string[],"honestLimitations":string}',
  ].join(' ');

  const userPrompt = [
    `Project Title: ${title}`,
    `Declared Target Role: ${framework.role}`,
    `Declared Technologies: ${technologies.join(', ') || 'None specified'}`,
    `Description: ${description}`,
    `Objectives: ${objectives || 'Not specified'}`,
    `User Contribution Explanation: ${contributionExplanation || 'Not provided'}`,
    `Documentation Provided:\n${documentationText || 'None'}`,
    `\n=== INSPECTED GITHUB REPOSITORY EVIDENCE ===\n${repoEvidenceText}`,
    `\n=== LIVE DEPLOYMENT CHECK ===\n${liveEvidenceText}`,
    `\n=== UPLOADED FILES EVIDENCE ===\n${fileEvidenceText}`,
  ].join('\n');

  const aiRes = await callConfiguredAi({
    userId: ctx.userId,
    feature: 'skill_eval',
    jsonMode: true,
    maxTokens: 2800,
    systemPrompt,
    userPrompt,
  });

  if (!aiRes.ok || !aiRes.content) {
    // Save submission as failed/pending so the user doesn't lose uploaded data, and report exact AI config/API error
    const failPayload = {
      user_id: ctx.userId,
      target_role: framework.role,
      roadmap_slug: framework.roadmapSlug,
      title,
      description,
      objectives,
      technologies,
      github_url: githubUrl,
      live_url: liveUrl,
      documentation_text: documentationText,
      contribution_explanation: contributionExplanation,
      uploaded_files: uploadedFilesMeta,
      repo_inspection: repoInspection,
      live_url_check: liveUrlCheck,
      evaluation_status: 'failed',
      evaluation_error: aiRes.error || 'AI provider error.',
      updated_at: new Date().toISOString(),
    };

    if (reEvaluateId) {
      await supabase.from('portfolio_projects').update(failPayload).eq('id', reEvaluateId);
    } else {
      await supabase.from('portfolio_projects').insert(failPayload);
    }

    return NextResponse.json(
      {
        ok: false,
        configured: aiRes.configured,
        repoInspection,
        liveUrlCheck,
        error: aiRes.error || 'Project could not be evaluated by AI provider.',
      },
      { status: aiRes.configured ? 502 : 503 }
    );
  }

  let validatedEval: z.infer<typeof aiProjectEvalSchema>;
  try {
    const rawJson = extractJsonFromAiResponse(aiRes.content);
    const check = aiProjectEvalSchema.safeParse(rawJson);
    if (!check.success) {
      return NextResponse.json(
        {
          ok: false,
          error: `AI returned malformed evaluation schema (${check.error.issues[0]?.path.join('.')}). Please try again.`,
        },
        { status: 502 }
      );
    }
    validatedEval = check.data;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'AI did not return valid structured JSON evaluation.' },
      { status: 502 }
    );
  }

  // Deterministic safeguard: if NO code/docs/repo files were inspectable, cap over-optimistic scores & force insufficient_evidence status!
  if (!hasCodeOrDocEvidence) {
    validatedEval.skillsObserved = validatedEval.skillsObserved.map((s) => ({
      ...s,
      category: 'Needs Further Verification',
      confidence: 'low',
    }));
  }

  const evaluationStatus = hasCodeOrDocEvidence ? 'evaluated' : 'insufficient_evidence';
  const nowIso = new Date().toISOString();

  const recordPayload = {
    user_id: ctx.userId,
    target_role: framework.role,
    roadmap_slug: framework.roadmapSlug,
    title,
    description,
    objectives,
    technologies,
    github_url: githubUrl,
    live_url: liveUrl,
    documentation_text: documentationText,
    contribution_explanation: contributionExplanation,
    uploaded_files: uploadedFilesMeta,
    repo_inspection: repoInspection,
    live_url_check: liveUrlCheck,
    ai_evaluation: validatedEval,
    evaluation_status: evaluationStatus,
    ai_provider: aiRes.provider,
    ai_model: process.env.AI_MODEL || 'configured-model',
    evaluation_error: null,
    evaluated_at: nowIso,
    updated_at: nowIso,
  };

  const query = reEvaluateId
    ? supabase
        .from('portfolio_projects')
        .update(recordPayload)
        .eq('id', reEvaluateId)
        .eq('user_id', ctx.userId)
        .select('*')
        .single()
    : supabase.from('portfolio_projects').insert(recordPayload).select('*').single();

  const { data: savedProject, error: dbErr } = await query;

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

  await logAuditEvent({
    actorId: ctx.userId,
    actorRole: ctx.role,
    action: reEvaluateId ? 'assessment.project_reevaluated' : 'assessment.project_evaluated',
    entityType: 'portfolio_project',
    entityId: savedProject?.id ?? null,
    metadata: { evaluationStatus, repoStatus: repoInspection.status },
  });

  const recognition = await evaluateAndAwardUserRecognition(ctx.userId);

  return NextResponse.json({
    ok: true,
    project: savedProject,
    repoInspection,
    liveUrlCheck,
    recognition,
  });
}

function formatRepoInspectionForAi(repo: RepoInspectionResult): string {
  if (repo.status === 'not_provided') {
    return 'No GitHub URL provided.';
  }
  if (repo.status !== 'accessible') {
    return `REPOSITORY INACCESSIBLE (status: ${repo.status}). Failure reason: ${repo.failureReason}`;
  }

  return [
    `Repository: ${repo.repoFullName} (branch: ${repo.defaultBranch})`,
    `Description: ${repo.description || 'None'}`,
    `Primary language: ${repo.primaryLanguage || 'Unknown'}`,
    `Languages byte share: ${JSON.stringify(repo.languages || {})}`,
    `Total files detected: ${repo.totalFilesDetected ?? 0}`,
    `Dependency manifests found: ${(repo.dependencyFilesFound || []).join(', ') || 'None'}`,
    `Test files found (${repo.testFilesFound?.length ?? 0}): ${(repo.testFilesFound || []).slice(0, 10).join(', ') || 'None detected'}`,
    `File tree sample:\n${(repo.fileTreeSample || []).slice(0, 60).join('\n')}`,
    `README excerpt:\n${repo.readmeExcerpt || 'No README found.'}`,
    `Sampled source files:\n${
      (repo.sampledFiles || [])
        .map((f) => `--- ${f.path} ---\n${f.excerpt}`)
        .join('\n\n') || 'No source files sampled.'
    }`,
  ].join('\n');
}
