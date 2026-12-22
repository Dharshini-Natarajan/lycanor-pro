'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  GitBranch,
  History,
  Info,
  Radar,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { SkillRadarChart } from '@/components/assessments/SkillRadarChart';
import type { EvaluatedSkillItem } from '@/lib/assessments/career-frameworks';

interface AssignmentItem {
  id: string;
  path_id: string;
  title: string;
  description: string;
  instructions: string;
  is_final_project: boolean;
  learning_paths: { title: string } | null;
}

interface SubmissionItem {
  id: string;
  github_url: string | null;
  written_explanation: string;
  status: string;
  submitted_at: string;
  ai_preliminary_feedback: {
    strengths?: string[];
    improvements?: string[];
    rubric_summary?: string;
  } | null;
  human_review_notes: string | null;
  assignments: { title: string } | null;
}

interface FinalProjectItem {
  id: string;
  title: string;
  status: string;
  github_url: string | null;
  tech_stack: string[];
  learning_paths: { title: string } | null;
}

interface PortfolioProjectRow {
  id: string;
  target_role: string;
  roadmap_slug: string | null;
  title: string;
  description: string;
  objectives: string;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  documentation_text: string;
  contribution_explanation: string;
  uploaded_files: { fileName: string; fileSize: number }[];
  repo_inspection: {
    status?: string;
    repoFullName?: string;
    totalFilesDetected?: number;
    hasTests?: boolean;
    dependencyFilesFound?: string[];
    languages?: Record<string, number>;
    failureReason?: string;
  };
  live_url_check: {
    status?: string;
    httpStatus?: number;
    pageTitle?: string;
    failureReason?: string;
  };
  ai_evaluation: {
    overallVerdict?: string;
    criteriaEvaluation?: Record<
      string,
      { score: number | null; evidenceSummary: string }
    >;
    skillsObserved?: {
      skill: string;
      category: string;
      confidence: string;
      evidenceFound: string;
    }[];
    strengths?: string[];
    missingEvidenceToVerify?: string[];
    honestLimitations?: string;
  } | null;
  evaluation_status: 'pending' | 'evaluated' | 'insufficient_evidence' | 'failed';
  ai_provider: string | null;
  evaluation_error: string | null;
  evaluated_at: string | null;
  created_at: string;
}

interface CareerAssessmentRow {
  id: string;
  target_role: string;
  roadmap_slug: string;
  readiness_score: number | null;
  sufficient_evidence: boolean;
  projects_analyzed_ids: string[];
  skill_breakdown: EvaluatedSkillItem[];
  overall_summary: string;
  methodology_note: string;
  evidence_warnings: string[];
  recommendations: {
    skill: string;
    priority: string;
    action: string;
    roadmapSlug: string;
    topicTitle: string;
  }[];
  review_requested: boolean;
  ai_provider: string | null;
  created_at: string;
}

const DEFAULT_ROLES = [
  'AI Engineer',
  'Web Developer',
  'Data Analyst',
  'Data Scientist',
  'UI/UX Product Designer',
  'Cloud & DevOps Engineer',
  'Cybersecurity Analyst',
];

export function AssessmentsClient({
  aiConfigured,
  initialSkills = [],
  initialTargetRole = '',
}: {
  aiConfigured: boolean;
  initialSkills?: string[];
  initialTargetRole?: string;
}) {
  const [selectedRole, setSelectedRole] = useState(
    DEFAULT_ROLES.includes(initialTargetRole) ? initialTargetRole : 'AI Engineer'
  );
  const [roles, setRoles] = useState<string[]>(DEFAULT_ROLES);
  const [portfolioProjects, setPortfolioProjects] = useState<PortfolioProjectRow[]>([]);
  const [careerAssessments, setCareerAssessments] = useState<CareerAssessmentRow[]>([]);
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);
  const [reportedSkills, setReportedSkills] = useState<string[]>(initialSkills);
  const [verifiedSkills, setVerifiedSkills] = useState<string[]>([]);
  const [migrationRequired, setMigrationRequired] = useState(false);

  const [selectedSkillName, setSelectedSkillName] = useState<string | null>(null);
  const [showPrevComparison, setShowPrevComparison] = useState(false);

  // Portfolio Project Submission form
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projObjectives, setProjObjectives] = useState('');
  const [projTech, setProjTech] = useState('');
  const [projGithub, setProjGithub] = useState('');
  const [projLive, setProjLive] = useState('');
  const [projDocs, setProjDocs] = useState('');
  const [projContrib, setProjContrib] = useState('');
  const [projFiles, setProjFiles] = useState<File[]>([]);
  const [evaluatingProject, setEvaluatingProject] = useState(false);

  // Re-evaluate existing project evidence modal/panel
  const [reEvalId, setReEvalId] = useState<string | null>(null);
  const [reEvalFiles, setReEvalFiles] = useState<File[]>([]);
  const [reEvalDocs, setReEvalDocs] = useState('');

  // Running skill-gap analysis
  const [runningGap, setRunningGap] = useState(false);

  // Existing Assignment + Final Project state (preserved!)
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [finalProjects, setFinalProjects] = useState<FinalProjectItem[]>([]);
  const [learningPaths, setLearningPaths] = useState<{ id: string; title: string }[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [assignGithub, setAssignGithub] = useState('');
  const [assignDemoUrl, setAssignDemoUrl] = useState('');
  const [assignExplanation, setAssignExplanation] = useState('');
  const [assignLanguage, setAssignLanguage] = useState('English');
  const [assignFiles, setAssignFiles] = useState<File[]>([]);
  const [submittingAssign, setSubmittingAssign] = useState(false);

  const [fpPathId, setFpPathId] = useState('');
  const [fpTitle, setFpTitle] = useState('');
  const [fpDescription, setFpDescription] = useState('');
  const [fpGithub, setFpGithub] = useState('');
  const [fpStack, setFpStack] = useState('');
  const [fpDemo, setFpDemo] = useState('');
  const [fpExplanation, setFpExplanation] = useState('');
  const [fpChallenges, setFpChallenges] = useState('');
  const [fpSolutions, setFpSolutions] = useState('');
  const [submittingFp, setSubmittingFp] = useState(false);

  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadAll = useCallback(async () => {
    const [subRes, gapRes] = await Promise.all([
      fetch('/api/assessments/submit'),
      fetch('/api/assessments/skill-gap'),
    ]);

    if (subRes.ok) {
      const sJson = (await subRes.json()) as {
        assignments?: AssignmentItem[];
        submissions?: SubmissionItem[];
        finalProjects?: FinalProjectItem[];
        learningPaths?: { id: string; title: string }[];
      };
      setAssignments(sJson.assignments || []);
      setSubmissions(sJson.submissions || []);
      setFinalProjects(sJson.finalProjects || []);
      setLearningPaths(sJson.learningPaths || []);
      if (sJson.assignments?.[0] && !selectedAssignmentId) {
        setSelectedAssignmentId(sJson.assignments[0].id);
      }
      if (sJson.learningPaths?.[0] && !fpPathId) {
        setFpPathId(sJson.learningPaths[0].id);
      }
    }

    if (gapRes.ok) {
      const gJson = (await gapRes.json()) as {
        careerAssessments?: CareerAssessmentRow[];
        portfolioProjects?: PortfolioProjectRow[];
        completedTopics?: string[];
        reportedSkills?: string[];
        verifiedSkills?: string[];
        migrationRequired?: boolean;
        roles?: string[];
      };
      setCareerAssessments(gJson.careerAssessments || []);
      setPortfolioProjects(gJson.portfolioProjects || []);
      setCompletedTopics(gJson.completedTopics || []);
      if (gJson.reportedSkills) setReportedSkills(gJson.reportedSkills);
      if (gJson.verifiedSkills) setVerifiedSkills(gJson.verifiedSkills);
      setMigrationRequired(Boolean(gJson.migrationRequired));
      if (gJson.roles && gJson.roles.length > 0) setRoles(gJson.roles);
    }
  }, [fpPathId, selectedAssignmentId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadAll();
    });
    return () => {
      active = false;
    };
  }, [loadAll]);

  const handleSubmitProjectForEval = async (e: React.FormEvent) => {
    e.preventDefault();
    setEvaluatingProject(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append('targetRole', selectedRole);
      fd.append('title', projTitle);
      fd.append('description', projDesc);
      fd.append('objectives', projObjectives);
      fd.append('technologies', projTech);
      fd.append('githubUrl', projGithub);
      fd.append('liveUrl', projLive);
      fd.append('documentationText', projDocs);
      fd.append('contributionExplanation', projContrib);
      for (const f of projFiles) fd.append('files', f);

      const res = await fetch('/api/assessments/projects', { method: 'POST', body: fd });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        project?: PortfolioProjectRow;
        repoInspection?: { status?: string; failureReason?: string };
        recognition?: { newlyAwardedBadges?: string[] };
      };

      if (!res.ok || !json.ok) {
        setStatusMsg({
          tone: 'error',
          text: json.error || 'Project evaluation failed.',
        });
        await loadAll();
        return;
      }

      const repoWarn =
        json.repoInspection?.status &&
        json.repoInspection.status !== 'accessible' &&
        json.repoInspection.status !== 'not_provided'
          ? ` Note: GitHub repository could not be accessed (${json.repoInspection.failureReason}).`
          : '';
      const badgeNote =
        json.recognition?.newlyAwardedBadges && json.recognition.newlyAwardedBadges.length > 0
          ? ` Unlocked badge(s): ${json.recognition.newlyAwardedBadges.join(', ')}.`
          : '';

      setProjTitle('');
      setProjDesc('');
      setProjObjectives('');
      setProjTech('');
      setProjGithub('');
      setProjLive('');
      setProjDocs('');
      setProjContrib('');
      setProjFiles([]);
      setStatusMsg({
        tone: 'success',
        text: `Project evaluated cleanly and saved.${repoWarn}${badgeNote}`,
      });
      await loadAll();
    } catch {
      setStatusMsg({ tone: 'error', text: 'Network error while evaluating project.' });
    } finally {
      setEvaluatingProject(false);
    }
  };

  const handleReEvaluate = async (proj: PortfolioProjectRow) => {
    setEvaluatingProject(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append('reEvaluateProjectId', proj.id);
      fd.append('targetRole', selectedRole);
      if (reEvalDocs.trim()) {
        fd.append('documentationText', `${proj.documentation_text || ''}\n\n${reEvalDocs}`);
      }
      for (const f of reEvalFiles) fd.append('files', f);

      const res = await fetch('/api/assessments/projects', { method: 'POST', body: fd });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Re-evaluation failed.' });
        return;
      }
      setReEvalId(null);
      setReEvalFiles([]);
      setReEvalDocs('');
      setStatusMsg({
        tone: 'success',
        text: `Updated evidence evaluated for "${proj.title}". Re-run Career Skill-Gap Analysis below to update your wheel.`,
      });
      await loadAll();
    } finally {
      setEvaluatingProject(false);
    }
  };

  const handleRunSkillGap = async () => {
    setRunningGap(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/assessments/skill-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetRole: selectedRole }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        assessment?: CareerAssessmentRow;
        recognition?: { newlyAwardedBadges?: string[]; newlyIssuedCertificates?: string[] };
      };
      if (!res.ok || !json.ok || !json.assessment) {
        setStatusMsg({ tone: 'error', text: json.error || 'Skill-gap analysis could not run.' });
        return;
      }
      const unlocks = [
        ...(json.recognition?.newlyAwardedBadges ?? []),
        ...(json.recognition?.newlyIssuedCertificates ?? []),
      ];
      setStatusMsg({
        tone: 'success',
        text:
          unlocks.length > 0
            ? `Evidence-based Skill-Gap Wheel updated! Unlocked: ${unlocks.join(', ')}.`
            : `Evidence-based Skill-Gap Analysis completed for ${selectedRole}.`,
      });
      setSelectedSkillName(json.assessment.skill_breakdown?.[0]?.skill ?? null);
      await loadAll();
    } catch {
      setStatusMsg({ tone: 'error', text: 'Network error running Skill-Gap Analysis.' });
    } finally {
      setRunningGap(false);
    }
  };

  const handleRequestHumanReview = async (assessmentId: string) => {
    const res = await fetch('/api/assessments/skill-gap', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assessmentId }),
    });
    if (res.ok) {
      setStatusMsg({ tone: 'success', text: 'Human review requested from LYCANOR.' });
      await loadAll();
    }
  };

  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingAssign(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append('kind', 'assignment');
      fd.append('assignmentId', selectedAssignmentId);
      fd.append('githubUrl', assignGithub);
      fd.append('demoVideoUrl', assignDemoUrl);
      fd.append('writtenExplanation', assignExplanation);
      fd.append('preferredLanguage', assignLanguage);
      for (const f of assignFiles) fd.append('files', f);

      const res = await fetch('/api/assessments/submit', { method: 'POST', body: fd });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not submit assignment.' });
        return;
      }
      setAssignExplanation('');
      setAssignGithub('');
      setAssignDemoUrl('');
      setAssignFiles([]);
      setStatusMsg({ tone: 'success', text: 'Assignment submitted for evaluation.' });
      await loadAll();
    } finally {
      setSubmittingAssign(false);
    }
  };

  const handleFinalProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingFp(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append('kind', 'final_project');
      fd.append('pathId', fpPathId);
      fd.append('title', fpTitle);
      fd.append('description', fpDescription);
      fd.append('githubUrl', fpGithub);
      fd.append('techStack', fpStack);
      fd.append('demoVideoUrl', fpDemo);
      fd.append('explanation', fpExplanation);
      fd.append('challengesFaced', fpChallenges);
      fd.append('solutionsImplemented', fpSolutions);

      const res = await fetch('/api/assessments/submit', { method: 'POST', body: fd });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not submit final project.' });
        return;
      }
      setFpTitle('');
      setFpDescription('');
      setFpExplanation('');
      setStatusMsg({ tone: 'success', text: 'Final project submitted for human review.' });
      await loadAll();
    } finally {
      setSubmittingFp(false);
    }
  };

  // Match latest & previous assessment for selectedRole (or latest overall)
  const roleHistory = careerAssessments.filter((a) => a.target_role === selectedRole);
  const latestAssessment = roleHistory[0] ?? careerAssessments[0] ?? null;
  const previousAssessment =
    roleHistory.length > 1
      ? roleHistory[1]
      : careerAssessments.find(
          (a) => a.id !== latestAssessment?.id && a.target_role === latestAssessment?.target_role
        ) ?? null;

  const activeSkillDetail =
    latestAssessment?.skill_breakdown?.find((s) => s.skill === selectedSkillName) ??
    latestAssessment?.skill_breakdown?.[0] ??
    null;

  const totalProjectsSubmitted = portfolioProjects.length + finalProjects.length;

  return (
    <div className="space-y-8">
      <div>
        <Badge tone="olive">Evidence-Driven AI Project Evaluation &amp; Skill Gap Engine</Badge>
        <h1 className="mt-2 text-3xl font-bold text-dark">
          Project Evaluation &amp; AI Skill-Gap Analysis
        </h1>
        <p className="mt-1 text-sm text-grey">
          Submit real projects with GitHub repositories, documentation, or code files. LYCANOR
          inspects accessible source evidence through configured AI to evaluate skills—never
          using arbitrary or self-reported percentages.
        </p>
      </div>

      {migrationRequired && (
        <Alert tone="warning" title="SQL Migration Required">
          Run <code>supabase/migrations/0005_core_features_upgrade.sql</code> in your Supabase SQL
          Editor to enable persistent project evidence evaluation and skill-gap history.
        </Alert>
      )}

      {!aiConfigured && (
        <Alert tone="warning" title="AI Provider Configuration Required">
          <code>AI_API_KEY</code> and <code>AI_PROVIDER</code> must be configured in{' '}
          <code>.env.local</code> for AI project evaluation and skill-gap analysis. LYCANOR never
          fabricates mock AI scores when credentials are missing.
        </Alert>
      )}

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      {/* STEP 1: PROFILE CONTEXT & TARGET ROLE */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div>
            <h2 className="text-lg font-bold text-dark">
              Step 1 · Target Career &amp; Learning Context
            </h2>
            <p className="text-xs text-grey">
              Skills self-reported on your profile remain separate from skills verified by submitted project evidence.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="target-career-select" className="text-xs font-semibold text-dark">
              Career Role:
            </label>
            <select
              id="target-career-select"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="min-h-10 rounded-xl border border-border-subtle bg-surface px-3 text-sm font-semibold"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-xs">
          <div className="rounded-xl bg-cream p-3">
            <p className="font-semibold text-grey uppercase">Self-Reported Skills (Unverified)</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {reportedSkills.length === 0 ? (
                <span className="text-grey">None listed on profile</span>
              ) : (
                reportedSkills.map((s) => (
                  <Badge key={s} tone="neutral">
                    {s} (reported only)
                  </Badge>
                ))
              )}
            </div>
          </div>
          <div className="rounded-xl bg-cream p-3">
            <p className="font-semibold text-olive uppercase">Admin-Verified &amp; Topics Done</p>
            <p className="mt-1 text-dark">
              <strong>{completedTopics.length}</strong> roadmap topics completed ·{' '}
              <strong>{verifiedSkills.length}</strong> human-verified skills
            </p>
          </div>
          <div className="rounded-xl bg-cream p-3">
            <p className="font-semibold text-forest uppercase">Evaluated Projects</p>
            <p className="mt-1 text-dark">
              <strong>{portfolioProjects.length}</strong> portfolio builds ·{' '}
              <strong>{finalProjects.length}</strong> capstones
            </p>
          </div>
        </div>
      </Card>

      {/* STEP 2: PROJECT SUBMISSION & EVIDENCE COLLECTION */}
      <Card padding="lg" className="space-y-5">
        <div className="border-b border-border-subtle pb-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
            <GitBranch className="h-5 w-5 text-forest" aria-hidden="true" />
            Step 2 · Submit Project Evidence for AI Inspection
          </h2>
          <p className="mt-1 text-xs text-grey">
            Public GitHub repositories are inspected for directory tree, README, dependencies,
            test files, and core code samples. Private repos cannot be read—upload source files or
            documentation directly instead.
          </p>
        </div>

        <form onSubmit={handleSubmitProjectForEval} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pe-title" className="block text-xs font-semibold text-dark">
                Project Title *
              </label>
              <input
                id="pe-title"
                type="text"
                required
                minLength={3}
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="e.g. FastAPI Resume & RAG Document Search Engine"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pe-tech" className="block text-xs font-semibold text-dark">
                Technologies &amp; Languages Used
              </label>
              <input
                id="pe-tech"
                type="text"
                value={projTech}
                onChange={(e) => setProjTech(e.target.value)}
                placeholder="Python, FastAPI, PyTorch, PostgreSQL, Docker"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pe-gh" className="block text-xs font-semibold text-dark">
                GitHub Repository URL (Public recommended)
              </label>
              <input
                id="pe-gh"
                type="url"
                value={projGithub}
                onChange={(e) => setProjGithub(e.target.value)}
                placeholder="https://github.com/username/project-repo"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pe-live" className="block text-xs font-semibold text-dark">
                Live Deployment URL (optional)
              </label>
              <input
                id="pe-live"
                type="url"
                value={projLive}
                onChange={(e) => setProjLive(e.target.value)}
                placeholder="https://your-demo-app.vercel.app"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pe-desc" className="block text-xs font-semibold text-dark">
                Project Description *
              </label>
              <textarea
                id="pe-desc"
                rows={3}
                required
                minLength={15}
                value={projDesc}
                onChange={(e) => setProjDesc(e.target.value)}
                placeholder="Explain what the application solves, architecture, and real outputs..."
                className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pe-contrib" className="block text-xs font-semibold text-dark">
                Your Contribution &amp; Objectives
              </label>
              <textarea
                id="pe-contrib"
                rows={3}
                value={projContrib}
                onChange={(e) => setProjContrib(e.target.value)}
                placeholder="Detail what modules you engineered, technical decisions made, and testing performed..."
                className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pe-docs" className="block text-xs font-semibold text-dark">
                Project Documentation / Architecture Notes (recommended if repo is private)
              </label>
              <textarea
                id="pe-docs"
                rows={3}
                value={projDocs}
                onChange={(e) => setProjDocs(e.target.value)}
                placeholder="Paste README sections, API schemas, evaluation metrics, or test logs..."
                className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pe-files" className="block text-xs font-semibold text-dark">
                Upload Source Code / Docs / Screenshots (.py, .ts, .js, .md, .pdf, .docx, .png)
              </label>
              <input
                id="pe-files"
                type="file"
                multiple
                onChange={(e) => setProjFiles(Array.from(e.target.files || []))}
                className="mt-1.5 block w-full rounded-xl border border-dashed border-border-subtle bg-cream p-3 text-xs"
              />
              {projFiles.length > 0 && (
                <p className="mt-1 text-[11px] text-forest">
                  Attached: {projFiles.map((f) => f.name).join(', ')}
                </p>
              )}
            </div>
          </div>

          <Button type="submit" loading={evaluatingProject} disabled={!aiConfigured}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Submit Project &amp; Run AI Evidence Inspection
          </Button>
        </form>

        {/* Submitted Projects List */}
        {portfolioProjects.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-border-subtle">
            <h3 className="text-sm font-bold text-dark">
              Evaluated Portfolio Projects ({portfolioProjects.length})
            </h3>
            <div className="grid gap-4 lg:grid-cols-2">
              {portfolioProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-2xl border border-border-subtle bg-cream p-4 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-dark">{proj.title}</p>
                      <p className="text-[11px] text-grey">
                        Target: {proj.target_role} ·{' '}
                        {new Date(proj.created_at).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <Badge
                      tone={
                        proj.evaluation_status === 'evaluated'
                          ? 'success'
                          : proj.evaluation_status === 'insufficient_evidence'
                          ? 'terracotta'
                          : 'neutral'
                      }
                    >
                      {proj.evaluation_status.replace(/_/g, ' ')}
                    </Badge>
                  </div>

                  {/* Repo & Live inspection transparency */}
                  <div className="rounded-xl bg-surface p-2.5 border border-border-subtle space-y-1">
                    <p>
                      <strong>GitHub Inspection: </strong>
                      {proj.repo_inspection?.status === 'accessible' ? (
                        <span className="text-dark font-medium">
                          Accessible ({proj.repo_inspection.repoFullName} ·{' '}
                          {proj.repo_inspection.totalFilesDetected ?? 0} files ·{' '}
                          {proj.repo_inspection.hasTests ? 'Tests found' : 'No test files detected'})
                        </span>
                      ) : proj.repo_inspection?.status === 'not_provided' ? (
                        <span className="text-grey">No repository URL supplied</span>
                      ) : (
                        <span className="text-grey">
                          {proj.repo_inspection?.failureReason || 'Repository inaccessible'}
                        </span>
                      )}
                    </p>
                    {proj.live_url_check?.status && proj.live_url_check.status !== 'not_provided' && (
                      <p>
                        <strong>Live URL: </strong>
                        {proj.live_url_check.status === 'reachable'
                          ? `HTTP ${proj.live_url_check.httpStatus} (${proj.live_url_check.pageTitle || 'Responded'})`
                          : proj.live_url_check.failureReason}
                      </p>
                    )}
                    {proj.uploaded_files?.length > 0 && (
                      <p>
                        <strong>Uploaded Files: </strong>
                        {proj.uploaded_files.map((f) => f.fileName).join(', ')}
                      </p>
                    )}
                  </div>

                  {proj.ai_evaluation?.overallVerdict && (
                    <p className="text-dark">{proj.ai_evaluation.overallVerdict}</p>
                  )}

                  {proj.ai_evaluation?.honestLimitations && (
                    <p className="rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] p-2 text-[11px] text-dark">
                      <AlertTriangle className="mr-1 inline h-3 w-3 text-dark" aria-hidden="true" />
                      <strong>Evidence Limitations: </strong>
                      {proj.ai_evaluation.honestLimitations}
                    </p>
                  )}

                  {proj.evaluation_error && (
                    <p className="rounded-lg border border-[#09090B]/20 bg-[#F4F4F5] dark:border-white/20 dark:bg-[#27272A] p-2 text-[11px] text-[#09090B] dark:text-white">
                      Error: {proj.evaluation_error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setReEvalId(reEvalId === proj.id ? null : proj.id)}
                      className="font-semibold text-forest underline cursor-pointer"
                    >
                      {reEvalId === proj.id ? 'Close' : 'Add Evidence / Re-Evaluate'}
                    </button>
                    {proj.github_url && (
                      <a
                        href={proj.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-grey hover:text-dark"
                      >
                        GitHub <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {reEvalId === proj.id && (
                    <div className="mt-2 space-y-2 rounded-xl border border-border-subtle bg-surface p-3">
                      <textarea
                        rows={2}
                        value={reEvalDocs}
                        onChange={(e) => setReEvalDocs(e.target.value)}
                        placeholder="Add supplementary code notes, README, or test results..."
                        className="w-full rounded-lg border border-border-subtle p-2 text-xs"
                      />
                      <input
                        type="file"
                        multiple
                        onChange={(e) => setReEvalFiles(Array.from(e.target.files || []))}
                        className="block w-full text-xs"
                      />
                      <Button
                        size="sm"
                        loading={evaluatingProject}
                        onClick={() => void handleReEvaluate(proj)}
                      >
                        Re-Evaluate with New Evidence
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* STEP 3: INTERACTIVE AI SKILL-GAP ANALYSIS WHEEL */}
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-dark">
              <Radar className="h-5 w-5 text-forest" aria-hidden="true" />
              Step 3 · Interactive Skill-Gap Analysis Wheel ({selectedRole})
            </h2>
            <p className="text-xs text-grey">
              Click any skill axis on the wheel to inspect project evidence, evaluation criteria,
              and recommended LYCANOR roadmap topics.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {previousAssessment && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowPrevComparison((v) => !v)}
              >
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                {showPrevComparison ? 'Hide Previous Run' : 'Compare Previous'}
              </Button>
            )}
            <Button
              onClick={() => void handleRunSkillGap()}
              loading={runningGap}
              disabled={!aiConfigured || totalProjectsSubmitted === 0}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Run Career Skill-Gap Analysis
            </Button>
          </div>
        </div>

        {totalProjectsSubmitted === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-subtle bg-cream p-8 text-center space-y-2">
            <ShieldAlert className="mx-auto h-9 w-9 text-dark" aria-hidden="true" />
            <h3 className="text-base font-bold text-dark">
              No Artificial Skill Scores Displayed
            </h3>
            <p className="mx-auto max-w-lg text-xs text-grey">
              You have not submitted any projects yet. Submit at least one project with accessible
              source code, documentation, or files in Step 2 to generate an evidence-grounded Skill-Gap Wheel.
            </p>
          </div>
        ) : !latestAssessment ? (
          <div className="rounded-2xl border border-dashed border-border-subtle bg-cream p-8 text-center space-y-3">
            <Radar className="mx-auto h-9 w-9 text-forest" aria-hidden="true" />
            <h3 className="text-base font-bold text-dark">
              Projects Ready for Career Skill-Gap Synthesis
            </h3>
            <p className="mx-auto max-w-lg text-xs text-grey">
              You have {totalProjectsSubmitted} submitted project(s). Click{' '}
              <strong>Run Career Skill-Gap Analysis</strong> above to map your project evidence
              against {selectedRole} competencies.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl bg-cream p-4 text-center">
                <p className="text-xs font-semibold uppercase text-grey">
                  Evidence-Based Readiness ({latestAssessment.target_role})
                </p>
                <p className="mt-1 text-3xl font-extrabold text-forest">
                  {latestAssessment.readiness_score !== null
                    ? `${latestAssessment.readiness_score}%`
                    : 'Insufficient Proof'}
                </p>
                <p className="mt-1 text-[11px] text-grey">
                  Analyzed {latestAssessment.projects_analyzed_ids.length} project(s) ·{' '}
                  {new Date(latestAssessment.created_at).toLocaleString('en-IN')}
                </p>
              </div>

              <SkillRadarChart
                axes={latestAssessment.skill_breakdown.map((s) => {
                  const prev = previousAssessment?.skill_breakdown?.find(
                    (p) => p.skill === s.skill
                  );
                  return {
                    label: s.skill,
                    value: s.score,
                    previousValue: prev?.score ?? null,
                    category: s.category,
                  };
                })}
                selectedLabel={activeSkillDetail?.skill ?? null}
                onSelect={(skill) => setSelectedSkillName(skill)}
                showComparison={showPrevComparison && Boolean(previousAssessment)}
              />

              <div className="rounded-xl bg-sage/40 p-3 text-[11px] text-dark space-y-1">
                <p className="font-semibold flex items-center gap-1">
                  <Info className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                  Scoring Methodology &amp; Disclaimer
                </p>
                <p className="text-grey">{latestAssessment.methodology_note}</p>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {latestAssessment.evidence_warnings?.length > 0 && (
                <Alert tone="warning" title="Evidence Verification Warnings">
                  <ul className="list-disc pl-4 text-xs space-y-0.5">
                    {latestAssessment.evidence_warnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </Alert>
              )}

              <div className="rounded-2xl bg-cream p-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-dark">Overall Evaluation Summary</p>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={latestAssessment.review_requested}
                    onClick={() => void handleRequestHumanReview(latestAssessment.id)}
                  >
                    {latestAssessment.review_requested
                      ? 'Human Review Requested'
                      : 'Request Human Review'}
                  </Button>
                </div>
                <p className="text-dark">{latestAssessment.overall_summary}</p>
              </div>

              {/* Selectable Skill Chips */}
              <div className="flex flex-wrap gap-1.5">
                {latestAssessment.skill_breakdown.map((sk) => {
                  const active = activeSkillDetail?.skill === sk.skill;
                  return (
                    <button
                      key={sk.skill}
                      type="button"
                      onClick={() => setSelectedSkillName(sk.skill)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'border-forest bg-forest text-white'
                          : 'border-border-subtle bg-surface text-dark hover:bg-sage/60'
                      }`}
                    >
                      {sk.skill} ({sk.score !== null ? `${sk.score}%` : sk.category === 'Needs Further Verification' ? 'Verify' : 'Unproven'})
                    </button>
                  );
                })}
              </div>

              {/* EVALUATION DETAILS INSPECTOR */}
              {activeSkillDetail && (
                <div className="rounded-2xl border border-forest/25 bg-surface p-4 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
                    <div>
                      <h3 className="text-base font-bold text-dark">{activeSkillDetail.skill}</h3>
                      <p className="text-[11px] text-grey">
                        Confidence: <strong className="capitalize">{activeSkillDetail.confidence}</strong>
                        {activeSkillDetail.reportedOnly && ' · Listed in self-reported profile only (not proven in project)'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        tone={
                          activeSkillDetail.category === 'Demonstrated'
                            ? 'success'
                            : activeSkillDetail.category === 'Partially Demonstrated'
                            ? 'terracotta'
                            : 'neutral'
                        }
                      >
                        {activeSkillDetail.category}
                      </Badge>
                      <span className="text-sm font-extrabold text-dark">
                        {activeSkillDetail.score !== null ? `${activeSkillDetail.score}/100` : 'No Score'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="font-semibold text-dark">Evaluation Rationale:</p>
                    <p className="mt-0.5 text-grey">{activeSkillDetail.reason}</p>
                  </div>

                  <div>
                    <p className="font-semibold text-dark">Supporting Projects &amp; Evidence Found:</p>
                    {activeSkillDetail.supportingProjects.length === 0 ? (
                      <p className="mt-0.5 text-grey">
                        None of the inspected projects currently demonstrate inspectable evidence for {activeSkillDetail.skill}.
                      </p>
                    ) : (
                      <ul className="mt-1 space-y-1">
                        {activeSkillDetail.supportingProjects.map((sp, idx) => (
                          <li key={idx} className="rounded-lg bg-cream p-2">
                            <strong className="text-dark">{sp.title}: </strong>
                            <span className="text-grey">{sp.evidenceFound}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {activeSkillDetail.missingEvidence.length > 0 && (
                    <div>
                      <p className="font-semibold text-dark">What Evidence Was Missing:</p>
                      <ul className="mt-1 list-disc pl-4 text-grey space-y-0.5">
                        {activeSkillDetail.missingEvidence.map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeSkillDetail.improvementAreas.length > 0 && (
                    <div>
                      <p className="font-semibold text-dark">How to Improve:</p>
                      <ul className="mt-1 list-disc pl-4 text-grey space-y-0.5">
                        {activeSkillDetail.improvementAreas.map((im) => (
                          <li key={im}>{im}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sage/45 p-3">
                    <div>
                      <p className="font-bold text-forest">Recommended Roadmap Action</p>
                      <p className="text-dark">{activeSkillDetail.nextAction}</p>
                    </div>
                    {activeSkillDetail.recommendedRoadmapTopic && (
                      <Link
                        href={`/learning/${activeSkillDetail.recommendedRoadmapTopic.slug}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-forest px-3 py-2 font-semibold text-white shrink-0"
                      >
                        Go to Topic
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {/* Historical Progress Comparison List */}
              {careerAssessments.length > 1 && (
                <div className="rounded-xl border border-border-subtle bg-cream p-3 text-xs space-y-1.5">
                  <p className="font-semibold text-dark flex items-center gap-1.5">
                    <History className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                    Historical Skill-Gap Evaluations ({careerAssessments.length})
                  </p>
                  <div className="space-y-1">
                    {careerAssessments.slice(0, 5).map((h) => (
                      <div key={h.id} className="flex items-center justify-between text-[11px]">
                        <span className="text-dark">
                          {h.target_role} · {h.projects_analyzed_ids.length} project(s)
                        </span>
                        <span className="text-grey">
                          {h.readiness_score !== null ? `${h.readiness_score}% readiness` : 'Insufficient proof'} ·{' '}
                          {new Date(h.created_at).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* STAGE-WISE ASSIGNMENT SUBMISSION + FINAL CAPSTONE PROJECT */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="lg">
          <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
            <FileCode2 className="h-5 w-5 text-forest" aria-hidden="true" />
            Submit Stage-Wise Assignment
          </h2>
          <form onSubmit={handleAssignmentSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="assign-select" className="block text-sm font-medium text-dark">
                Select module assignment
              </label>
              <select
                id="assign-select"
                value={selectedAssignmentId}
                onChange={(e) => setSelectedAssignmentId(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              >
                {assignments.filter((a) => !a.is_final_project).length === 0 ? (
                  <option value="">Seed database to load assignments</option>
                ) : (
                  assignments
                    .filter((a) => !a.is_final_project)
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.learning_paths?.title ? `${a.learning_paths.title} — ` : ''}
                        {a.title}
                      </option>
                    ))
                )}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="assign-gh" className="block text-xs font-medium text-grey">
                  GitHub repository URL
                </label>
                <input
                  id="assign-gh"
                  type="url"
                  value={assignGithub}
                  onChange={(e) => setAssignGithub(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="assign-lang" className="block text-xs font-medium text-grey">
                  Explanation language
                </label>
                <input
                  id="assign-lang"
                  type="text"
                  value={assignLanguage}
                  onChange={(e) => setAssignLanguage(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="assign-demo" className="block text-xs font-medium text-grey">
                Demonstration video URL (optional)
              </label>
              <input
                id="assign-demo"
                type="url"
                value={assignDemoUrl}
                onChange={(e) => setAssignDemoUrl(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="assign-files" className="block text-xs font-medium text-grey">
                Attach screenshots or documentation (PDF/PNG/JPG)
              </label>
              <input
                id="assign-files"
                type="file"
                multiple
                onChange={(e) => setAssignFiles(Array.from(e.target.files || []))}
                className="mt-1 block w-full text-xs"
              />
            </div>
            <div>
              <label htmlFor="assign-exp" className="block text-sm font-medium text-dark">
                Written explanation &amp; approach
              </label>
              <textarea
                id="assign-exp"
                rows={4}
                required
                minLength={15}
                value={assignExplanation}
                onChange={(e) => setAssignExplanation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
              />
            </div>
            <Button type="submit" loading={submittingAssign} disabled={!selectedAssignmentId}>
              Submit Assignment
            </Button>
          </form>
        </Card>

        <Card id="final-project" padding="lg">
          <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
            <Award className="h-5 w-5 text-dark" aria-hidden="true" />
            Submit Final Capstone Project
          </h2>
          <form onSubmit={handleFinalProjectSubmit} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="fp-path" className="block text-xs font-medium text-grey">
                  Learning Path
                </label>
                <select
                  id="fp-path"
                  value={fpPathId}
                  onChange={(e) => setFpPathId(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                >
                  {learningPaths.map((lp) => (
                    <option key={lp.id} value={lp.id}>
                      {lp.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="fp-title" className="block text-xs font-medium text-grey">
                  Project Title
                </label>
                <input
                  id="fp-title"
                  type="text"
                  required
                  value={fpTitle}
                  onChange={(e) => setFpTitle(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="url"
                value={fpGithub}
                onChange={(e) => setFpGithub(e.target.value)}
                placeholder="GitHub Repository URL"
                aria-label="Final project GitHub URL"
                className="min-h-10 rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
              <input
                type="text"
                value={fpStack}
                onChange={(e) => setFpStack(e.target.value)}
                placeholder="Tech stack (comma-separated)"
                aria-label="Tech stack"
                className="min-h-10 rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>
            <input
              type="url"
              value={fpDemo}
              onChange={(e) => setFpDemo(e.target.value)}
              placeholder="Demonstration video URL"
              aria-label="Demonstration video URL"
              className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
            <textarea
              rows={2}
              required
              value={fpDescription}
              onChange={(e) => setFpDescription(e.target.value)}
              placeholder="Project description & real-world purpose..."
              aria-label="Project description"
              className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
            />
            <textarea
              rows={2}
              required
              value={fpExplanation}
              onChange={(e) => setFpExplanation(e.target.value)}
              placeholder="Architecture & implementation explanation..."
              aria-label="Implementation explanation"
              className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <textarea
                rows={2}
                value={fpChallenges}
                onChange={(e) => setFpChallenges(e.target.value)}
                placeholder="Challenges faced..."
                aria-label="Challenges faced"
                className="w-full rounded-xl border border-border-subtle bg-surface p-2.5 text-xs"
              />
              <textarea
                rows={2}
                value={fpSolutions}
                onChange={(e) => setFpSolutions(e.target.value)}
                placeholder="Solutions implemented..."
                aria-label="Solutions implemented"
                className="w-full rounded-xl border border-border-subtle bg-surface p-2.5 text-xs"
              />
            </div>
            <Button type="submit" loading={submittingFp} disabled={!fpPathId}>
              Submit Final Project
            </Button>
          </form>
        </Card>
      </div>

      {/* Submission History */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold text-dark">
          Module Assignments &amp; Capstone History ({submissions.length + finalProjects.length})
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {submissions.map((s) => (
            <div key={s.id} className="rounded-xl border border-border-subtle bg-cream p-3.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <strong className="text-dark">{s.assignments?.title || 'Assignment'}</strong>
                <Badge tone="olive">{s.status.replace(/_/g, ' ')}</Badge>
              </div>
              <p className="text-grey line-clamp-2">{s.written_explanation}</p>
              {s.ai_preliminary_feedback?.rubric_summary && (
                <p className="rounded-lg bg-surface p-2 text-[11px] text-dark">
                  <strong>Preliminary AI Feedback:</strong>{' '}
                  {s.ai_preliminary_feedback.rubric_summary}
                </p>
              )}
              {s.human_review_notes && (
                <p className="rounded-lg border border-border-subtle bg-[#FAFAFA] dark:bg-[#18181B] p-2 text-[11px] text-dark">
                  <CheckCircle2 className="mr-1 inline h-3 w-3" aria-hidden="true" />
                  <strong>Reviewer Note:</strong> {s.human_review_notes}
                </p>
              )}
            </div>
          ))}
          {finalProjects.map((fp) => (
            <div key={fp.id} className="rounded-xl border border-border-subtle bg-sage/40 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <strong className="text-dark">Capstone: {fp.title}</strong>
                <Badge tone="forest">{fp.status.replace(/_/g, ' ')}</Badge>
              </div>
              <p className="text-grey">{fp.learning_paths?.title}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
