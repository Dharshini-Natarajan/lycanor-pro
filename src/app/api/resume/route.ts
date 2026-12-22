import { NextResponse } from 'next/server';
import mammoth from 'mammoth';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { callConfiguredAi } from '@/lib/ai/provider';
import {
  ALLOWED_STUDY_MIMES,
  sanitizePlainText,
  verifyFileMagicBytes,
} from '@/lib/security/validation';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';

function extractPdfPrintableText(buffer: Buffer): string {
  const raw = buffer.toString('latin1');
  const matches = raw.match(/\(([^()\\]{3,200})\)/g) ?? [];
  return matches
    .map((m) => m.slice(1, -1).replace(/[^\x20-\x7E]/g, ' '))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20000);
}

const KNOWN_SKILLS = [
  'typescript', 'javascript', 'react', 'next.js', 'nextjs', 'node.js', 'python', 'java',
  'c++', 'sql', 'postgresql', 'supabase', 'docker', 'kubernetes', 'aws', 'azure', 'gcp',
  'tailwind', 'html', 'css', 'figma', 'ui/ux', 'machine learning', 'deep learning',
  'generative ai', 'rag', 'langchain', 'pandas', 'power bi', 'tableau', 'playwright',
  'selenium', 'git', 'ci/cd', 'rest api', 'graphql', 'flutter', 'kotlin', 'swift',
];

function computeDeterministicSkillMatch(resumeText: string, jdText: string) {
  const rLower = resumeText.toLowerCase();
  const jLower = jdText.toLowerCase();

  const jdSkills = KNOWN_SKILLS.filter((sk) => jLower.includes(sk));
  const matched = jdSkills.filter((sk) => rLower.includes(sk));
  const missing = jdSkills.filter((sk) => !rLower.includes(sk));

  const score =
    jdSkills.length > 0
      ? Math.round((matched.length / jdSkills.length) * 100)
      : 50;

  return { score, matched, missing };
}

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { data } = await supabase
    .from('resume_analyses')
    .select('*')
    .eq('user_id', ctx.userId)
    .order('created_at', { ascending: false })
    .limit(10);

  return NextResponse.json({ analyses: data ?? [] });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'resume:analyze'), 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many resume analyses. Please pause.' }, { status: 429 });
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: 'Form data expected.' }, { status: 400 });

  const targetRole = sanitizePlainText(String(formData.get('targetRole') || 'Target Role'), 120);
  const jobDescription = sanitizePlainText(String(formData.get('jobDescription') || ''), 16000);
  let resumeText = sanitizePlainText(String(formData.get('resumeText') || ''), 20000);
  const file = formData.get('resumeFile');

  if (file instanceof File && file.size > 0) {
    if (file.size > 15 * 1024 * 1024 || !ALLOWED_STUDY_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: 'Resume file must be PDF, DOCX, TXT, or MD under 15 MB.' },
        { status: 400 }
      );
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!verifyFileMagicBytes(bytes, file.type)) {
      return NextResponse.json({ error: 'Resume file failed verification.' }, { status: 400 });
    }
    const buf = Buffer.from(bytes);
    if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const res = await mammoth.extractRawText({ buffer: buf });
      resumeText = sanitizePlainText(res.value, 20000);
    } else if (file.type === 'application/pdf') {
      resumeText = extractPdfPrintableText(buf) || resumeText;
    } else {
      resumeText = sanitizePlainText(buf.toString('utf8'), 20000);
    }
  }

  if (resumeText.length < 40 || jobDescription.length < 30) {
    return NextResponse.json(
      { error: 'Provide both your resume content (40+ chars) and a job description (30+ chars).' },
      { status: 400 }
    );
  }

  const deterministic = computeDeterministicSkillMatch(resumeText, jobDescription);

  const aiRes = await callConfiguredAi({
    userId: ctx.userId,
    feature: 'skill_eval',
    jsonMode: true,
    systemPrompt:
      'You are LYCANOR Resume Tailoring Coach. Analyse resume vs job description. STRICT RULE: NEVER invent fake jobs, companies, dates, metrics, or skills the candidate does not possess. Only refine phrasing of existing experience and highlight missing skills transparently. Return valid JSON: {match_score:int, matched_skills:string[], missing_skills:string[], suggestions:string[], rewritten_bullets:array of {before:string, after:string, rationale:string}, tailored_resume_md:string}.',
    userPrompt: `Target Role: ${targetRole}\n\nCandidate Resume:\n${resumeText.slice(0, 9000)}\n\nJob Description:\n${jobDescription.slice(0, 7000)}`,
  });

  let payload: {
    match_score: number;
    matched_skills: string[];
    missing_skills: string[];
    suggestions: string[];
    rewritten_bullets: { before: string; after: string; rationale: string }[];
    tailored_resume_md: string;
  };

  if (aiRes.ok && aiRes.content) {
    try {
      const parsed = JSON.parse(aiRes.content) as Partial<typeof payload>;
      payload = {
        match_score: Math.max(0, Math.min(100, Math.round(Number(parsed.match_score ?? deterministic.score)))),
        matched_skills: Array.isArray(parsed.matched_skills)
          ? parsed.matched_skills
          : deterministic.matched,
        missing_skills: Array.isArray(parsed.missing_skills)
          ? parsed.missing_skills
          : deterministic.missing,
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        rewritten_bullets: Array.isArray(parsed.rewritten_bullets) ? parsed.rewritten_bullets : [],
        tailored_resume_md: String(parsed.tailored_resume_md || resumeText),
      };
    } catch {
      payload = {
        match_score: deterministic.score,
        matched_skills: deterministic.matched,
        missing_skills: deterministic.missing,
        suggestions: ['Align project descriptions with the role keywords without fabricating experience.'],
        rewritten_bullets: [],
        tailored_resume_md: resumeText,
      };
    }
  } else {
    // Deterministic skill-overlap analysis when AI key is not configured (explicitly noted)
    payload = {
      match_score: deterministic.score,
      matched_skills: deterministic.matched,
      missing_skills: deterministic.missing,
      suggestions: [
        'Configure AI_API_KEY in .env.local to unlock AI bullet rewriting and full tailored Markdown generation.',
        ...(deterministic.missing.length > 0
          ? [`Consider learning or demonstrating evidence for: ${deterministic.missing.join(', ')}.`]
          : ['All detected core technical keywords in the JD are already present in your resume.']),
      ],
      rewritten_bullets: [],
      tailored_resume_md: `# Tailored Resume Summary — ${targetRole}\n\n${resumeText}`,
    };
  }

  const { data: saved, error } = await supabase
    .from('resume_analyses')
    .insert({
      user_id: ctx.userId,
      target_role: targetRole,
      resume_text: resumeText,
      job_description: jobDescription,
      match_score: payload.match_score,
      matched_skills: payload.matched_skills,
      missing_skills: payload.missing_skills,
      suggestions: payload.suggestions,
      rewritten_bullets: payload.rewritten_bullets,
      tailored_resume_md: payload.tailored_resume_md,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({
    ok: true,
    aiConfigured: aiRes.configured && aiRes.ok,
    analysis: saved,
  });
}
