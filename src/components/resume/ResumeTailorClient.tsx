'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, FileCheck2, Sparkles, XCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

interface ResumeAnalysisRow {
  id: string;
  target_role: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  suggestions: string[];
  rewritten_bullets: { before: string; after: string; rationale: string }[];
  tailored_resume_md: string;
  created_at: string;
}

export function ResumeTailorClient({ aiConfigured }: { aiConfigured: boolean }) {
  const [targetRole, setTargetRole] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyses, setAnalyses] = useState<ResumeAnalysisRow[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error' | 'info'; text: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetch('/api/resume')
      .then((r) => (r.ok ? r.json() : { analyses: [] }))
      .then((json: { analyses?: ResumeAnalysisRow[] }) => {
        if (active) setAnalyses(json.analyses || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzing(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append('targetRole', targetRole);
      fd.append('resumeText', resumeText);
      fd.append('jobDescription', jobDescription);
      if (resumeFile) fd.append('resumeFile', resumeFile);

      const res = await fetch('/api/resume', { method: 'POST', body: fd });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        aiConfigured?: boolean;
        analysis?: ResumeAnalysisRow;
      };

      if (!res.ok || !json.ok || !json.analysis) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not analyze resume.' });
        return;
      }

      setAnalyses((prev) => [json.analysis!, ...prev]);
      setStatusMsg({
        tone: json.aiConfigured ? 'success' : 'info',
        text: json.aiConfigured
          ? 'Resume compatibility & honest bullet tailoring complete!'
          : 'Keyword match analysis complete. Add AI_API_KEY in .env.local for AI bullet rewriting.',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDownload = (item: ResumeAnalysisRow) => {
    const blob = new Blob([item.tailored_resume_md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lycanor-tailored-resume-${item.target_role.toLowerCase().replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const latest = analyses[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="aqua">Honest Career Alignment</Badge>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-dark">
            <FileCheck2 className="h-6 w-6 text-forest" aria-hidden="true" />
            Resume &amp; Job Description Tailoring
          </h1>
          <p className="text-sm text-grey">
            Compare your actual skills against target roles, uncover gaps, and sharpen phrasing
            without ever inventing fake experience.
          </p>
        </div>
        {!aiConfigured && <Badge tone="terracotta">Deterministic Mode (Set AI_API_KEY for AI)</Badge>}
      </div>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card padding="lg" className="lg:col-span-5">
          <form onSubmit={handleAnalyze} className="space-y-4">
            <div>
              <label htmlFor="res-role" className="block text-xs font-semibold text-dark">
                Target Role
              </label>
              <input
                id="res-role"
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Junior Full-Stack Engineer"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="res-file" className="block text-xs font-semibold text-dark">
                Upload Resume (PDF, DOCX, TXT, MD)
              </label>
              <input
                id="res-file"
                type="file"
                accept=".pdf,.docx,.txt,.md"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                className="mt-1 block w-full text-xs"
              />
            </div>

            <div>
              <label htmlFor="res-text" className="block text-xs font-semibold text-dark">
                Or Paste Resume Text
              </label>
              <textarea
                id="res-text"
                rows={5}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume summary, projects, skills, and education..."
                className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-xs"
              />
            </div>

            <div>
              <label htmlFor="res-jd" className="block text-xs font-semibold text-dark">
                Target Job Description
              </label>
              <textarea
                id="res-jd"
                rows={5}
                required
                minLength={30}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description or role requirements..."
                className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-xs"
              />
            </div>

            <Button type="submit" variant="gradient" loading={analyzing} className="w-full">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Analyze Compatibility &amp; Tailor
            </Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-7">
          {!latest ? (
            <Card padding="lg" className="text-center py-14">
              <FileCheck2 className="mx-auto h-10 w-10 text-forest/60" aria-hidden="true" />
              <h2 className="mt-3 text-base font-bold text-dark">Ready to analyze your fit</h2>
              <p className="mt-1 text-xs text-grey">
                Submit your resume and a job description to see your compatibility score, matched
                skills, missing skills, and before-and-after bullet improvements.
              </p>
            </Card>
          ) : (
            <Card padding="lg" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-grey">
                    Compatibility Analysis
                  </p>
                  <h2 className="text-xl font-bold text-dark">{latest.target_role}</h2>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-2xl font-extrabold text-forest">{latest.match_score}%</p>
                    <p className="text-[11px] text-grey">Skill Match</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleDownload(latest)}>
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Export
                  </Button>
                </div>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-sage">
                <div
                  className="h-full ly-gradient-ai"
                  style={{ width: `${latest.match_score}%` }}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-cream p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-dark">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Matched Skills ({latest.matched_skills.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {latest.matched_skills.length === 0 ? (
                      <span className="text-xs text-grey">None detected yet</span>
                    ) : (
                      latest.matched_skills.map((s) => (
                        <Badge key={s} tone="success">
                          {s}
                        </Badge>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-cream p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-grey">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Missing / Unverified Skills ({latest.missing_skills.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {latest.missing_skills.length === 0 ? (
                      <span className="text-xs text-grey">No gaps detected</span>
                    ) : (
                      latest.missing_skills.map((s) => (
                        <Badge key={s} tone="terracotta">
                          {s}
                        </Badge>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {latest.suggestions.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-dark">Improvement Recommendations</h3>
                  <ul className="mt-2 list-disc pl-5 text-xs text-dark space-y-1">
                    {latest.suggestions.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {latest.rewritten_bullets.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-bold text-dark">Before &amp; After Comparisons</h3>
                  {latest.rewritten_bullets.map((b, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border-subtle bg-cream p-3 text-xs space-y-1.5"
                    >
                      <p className="text-grey">
                        <strong>Before:</strong> {b.before}
                      </p>
                      <p className="text-dark">
                        <strong className="text-forest">After:</strong> {b.after}
                      </p>
                      <p className="text-[11px] text-olive">{b.rationale}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
