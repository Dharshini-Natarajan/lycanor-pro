import { NextResponse } from 'next/server';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { callConfiguredAi } from '@/lib/ai/provider';
import {
  ALLOWED_IMAGE_MIMES,
  ALLOWED_STUDY_MIMES,
  sanitizeFileName,
  sanitizePlainText,
  verifyFileMagicBytes,
} from '@/lib/security/validation';
import { logAuditEvent } from '@/lib/security/audit';
import { evaluateAndAwardUserRecognition } from '@/lib/achievements/engine';

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const [assignmentsRes, submissionsRes, finalRes, pathsRes] = await Promise.all([
    supabase
      .from('assignments')
      .select('id, path_id, title, description, instructions, is_final_project, learning_paths(title)')
      .order('created_at', { ascending: true }),
    supabase
      .from('assignment_submissions')
      .select('*, assignments(title, is_final_project)')
      .eq('user_id', ctx.userId)
      .order('submitted_at', { ascending: false }),
    supabase
      .from('final_projects')
      .select('*, learning_paths(title)')
      .eq('user_id', ctx.userId)
      .order('submitted_at', { ascending: false }),
    supabase.from('learning_paths').select('id, title, slug').order('title'),
  ]);

  return NextResponse.json({
    assignments: assignmentsRes.data ?? [],
    submissions: submissionsRes.data ?? [],
    finalProjects: finalRes.data ?? [],
    learningPaths: pathsRes.data ?? [],
  });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: 'Form data expected.' }, { status: 400 });
  }

  const kind = String(formData.get('kind') || 'assignment');
  const preferredLanguage = sanitizePlainText(String(formData.get('preferredLanguage') || 'English'), 40);
  const githubUrl = sanitizePlainText(String(formData.get('githubUrl') || ''), 300) || null;
  const demoVideoUrl = sanitizePlainText(String(formData.get('demoVideoUrl') || ''), 300) || null;

  // Validate and store optional uploaded artifact
  const uploadedPaths: string[] = [];
  const files = formData.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
  for (const file of files.slice(0, 4)) {
    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: 'Each file must be 20 MB or smaller.' }, { status: 400 });
    }
    const allowed = ALLOWED_IMAGE_MIMES.has(file.type) || ALLOWED_STUDY_MIMES.has(file.type);
    if (!allowed) {
      return NextResponse.json({ error: `Unsupported file type: ${file.type}` }, { status: 400 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!verifyFileMagicBytes(bytes, file.type)) {
      return NextResponse.json({ error: 'File failed content verification.' }, { status: 400 });
    }
    const path = `${ctx.userId}/submissions/${Date.now()}-${sanitizeFileName(file.name)}`;
    const { error: upErr } = await supabase.storage
      .from('lycanor-assessments')
      .upload(path, bytes, { contentType: file.type, upsert: false });
    if (!upErr) uploadedPaths.push(path);
  }

  if (kind === 'final_project') {
    const pathId = String(formData.get('pathId') || '');
    const title = sanitizePlainText(String(formData.get('title') || ''), 160);
    const description = sanitizePlainText(String(formData.get('description') || ''), 3000);
    const techStackRaw = String(formData.get('techStack') || '');
    const techStack = techStackRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 15);
    const explanation = sanitizePlainText(String(formData.get('explanation') || ''), 4000);
    const challenges = sanitizePlainText(String(formData.get('challengesFaced') || ''), 2000);
    const solutions = sanitizePlainText(String(formData.get('solutionsImplemented') || ''), 2000);

    if (!pathId || title.length < 3 || description.length < 15 || explanation.length < 15) {
      return NextResponse.json(
        { error: 'Please complete title, learning path, description, and explanation.' },
        { status: 400 }
      );
    }

    const { data: fp, error } = await supabase
      .from('final_projects')
      .insert({
        path_id: pathId,
        user_id: ctx.userId,
        title,
        description,
        github_url: githubUrl,
        tech_stack: techStack,
        screenshot_urls: uploadedPaths,
        demo_video_url: demoVideoUrl,
        explanation,
        challenges_faced: challenges || 'Not specified',
        solutions_implemented: solutions || 'Not specified',
        preferred_language: preferredLanguage,
        status: 'submitted',
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await logAuditEvent({
      actorId: ctx.userId,
      actorRole: ctx.role,
      action: 'assessment.final_project_submitted',
      entityType: 'final_project',
      entityId: fp.id,
    });

    const recognition = await evaluateAndAwardUserRecognition(ctx.userId);
    return NextResponse.json({ ok: true, finalProject: fp, recognition });
  }

  // Stage-wise assignment submission
  const assignmentId = String(formData.get('assignmentId') || '');
  const writtenExplanation = sanitizePlainText(
    String(formData.get('writtenExplanation') || ''),
    4000
  );

  if (!assignmentId || writtenExplanation.length < 15) {
    return NextResponse.json(
      { error: 'Select an assignment and provide a written explanation (15+ characters).' },
      { status: 400 }
    );
  }

  // Optional AI preliminary feedback if AI is configured
  let aiPreliminary: Record<string, unknown> | null = null;
  const aiRes = await callConfiguredAi({
    userId: ctx.userId,
    feature: 'skill_eval',
    jsonMode: true,
    systemPrompt:
      'Provide constructive preliminary feedback for a learner practical assignment. Do NOT claim certification or employability. Return JSON: {strengths: string[], improvements: string[], rubric_summary: string, disclaimer: string}.',
    userPrompt: `Language: ${preferredLanguage}\nGitHub: ${githubUrl || 'None'}\nExplanation: ${writtenExplanation}`,
  });

  if (aiRes.ok && aiRes.content) {
    try {
      aiPreliminary = JSON.parse(aiRes.content) as Record<string, unknown>;
    } catch {
      aiPreliminary = { rubric_summary: aiRes.content };
    }
  }

  const { data: sub, error } = await supabase
    .from('assignment_submissions')
    .insert({
      assignment_id: assignmentId,
      user_id: ctx.userId,
      github_url: githubUrl,
      file_urls: uploadedPaths,
      demo_video_url: demoVideoUrl,
      written_explanation: writtenExplanation,
      preferred_language: preferredLanguage,
      status: aiPreliminary ? 'ai_reviewed' : 'submitted',
      ai_preliminary_feedback: aiPreliminary,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAuditEvent({
    actorId: ctx.userId,
    actorRole: ctx.role,
    action: 'assessment.assignment_submitted',
    entityType: 'assignment_submission',
    entityId: sub.id,
  });

  const recognition = await evaluateAndAwardUserRecognition(ctx.userId);
  return NextResponse.json({ ok: true, submission: sub, recognition });
}
