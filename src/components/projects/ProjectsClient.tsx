'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, CheckCircle2, FolderKanban, IndianRupee, Shield } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import type { UserRole } from '@/lib/auth/session';

export function ProjectsClient({ role }: { role: UserRole }) {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  // Partner submission form
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [subSummary, setSubSummary] = useState('');
  const [subGithub, setSubGithub] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Company deliverable feedback
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const json = (await res.json()) as Record<string, unknown>;
        setData(json);
        const assignments = (json.assignments as { project_id: string }[]) || [];
        if (assignments[0] && !selectedProjectId) {
          setSelectedProjectId(assignments[0].project_id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadProjects();
    });
    return () => {
      active = false;
    };
  }, [loadProjects]);

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_task_work',
          projectId: selectedProjectId,
          taskId: selectedTaskId || null,
          summary: subSummary,
          githubUrl: subGithub,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Submission failed.' });
        return;
      }
      setSubSummary('');
      setSubGithub('');
      setStatusMsg({
        tone: 'success',
        text: 'Deliverable submitted to LYCANOR for internal quality review.',
      });
      await loadProjects();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompanyDecision = async (
    deliverableId: string,
    decision: 'accepted' | 'revision_requested'
  ) => {
    setStatusMsg(null);
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'deliverable_feedback',
        deliverableId,
        decision,
        feedback: feedbackMap[deliverableId] || '',
      }),
    });
    if (res.ok) {
      setStatusMsg({
        tone: 'success',
        text:
          decision === 'accepted'
            ? 'Deliverable marked as accepted.'
            : 'Revision request recorded for the LYCANOR delivery team.',
      });
      await loadProjects();
    }
  };

  if (loading) return <Card>Loading projects workspace...</Card>;

  if (role === 'admin') {
    const projects = (data?.projects as {
      id: string;
      title: string;
      status: string;
      progress_percent: number;
      company_profiles: { company_name: string } | null;
    }[]) || [];
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-dark">LYCANOR Projects Overview</h1>
            <p className="text-sm text-grey">
              All partner selection, milestones, and client deliverables are manually managed in
              the Admin Control Centre.
            </p>
          </div>
          <Link
            href="/admin"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-medium text-white"
          >
            <Shield className="h-4 w-4" aria-hidden="true" />
            Manage in Admin Centre
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <Card key={p.id}>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-dark">{p.title}</span>
                <Badge tone="forest">{p.status.replace(/_/g, ' ')}</Badge>
              </div>
              <p className="mt-1 text-xs text-grey">
                Client: {p.company_profiles?.company_name || 'Company'}
              </p>
              <p className="mt-2 text-xs text-olive font-medium">{p.progress_percent}% complete</p>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (role === 'company') {
    const projects = (data?.projects as {
      id: string;
      title: string;
      description: string;
      agreed_scope: string;
      deliverables_summary: string;
      status: string;
      progress_percent: number;
      target_end_date: string | null;
      project_milestones: {
        id: string;
        title: string;
        due_date: string | null;
        status: string;
        client_visible: boolean;
      }[];
      project_deliverables: {
        id: string;
        title: string;
        description: string;
        status: string;
        client_feedback: string | null;
      }[];
    }[]) || [];
    const enquiries = (data?.enquiries as {
      id: string;
      project_title: string;
      status: string;
      budget_range: string;
      expected_timeline: string;
    }[]) || [];
    const invoices = (data?.invoices as {
      id: string;
      invoice_number: string;
      amount: number;
      currency: string;
      status: string;
    }[]) || [];

    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge tone="forest">Client Project Portal</Badge>
            <h1 className="mt-2 text-2xl font-bold text-dark">Your LYCANOR Projects</h1>
            <p className="text-sm text-grey">
              All communication, quality assurance, and delivery are coordinated directly through
              LYCANOR.
            </p>
          </div>
          <Link
            href="/services#enquiry"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-medium text-white"
          >
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            New Service Enquiry
          </Link>
        </div>

        {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

        {projects.length === 0 ? (
          <Card padding="lg">
            <p className="text-sm text-grey">
              No active confirmed projects yet. Submitted enquiries appear below while LYCANOR
              reviews scope and prepares your quotation.
            </p>
          </Card>
        ) : (
          <div className="space-y-5">
            {projects.map((p) => (
              <Card key={p.id} padding="lg" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-dark">{p.title}</h2>
                    <p className="mt-1 text-sm text-grey">{p.description}</p>
                  </div>
                  <Badge tone="olive">{p.status.replace(/_/g, ' ')}</Badge>
                </div>
                <div className="grid gap-4 text-xs sm:grid-cols-2">
                  <div className="rounded-xl bg-cream p-3">
                    <p className="font-semibold text-dark">Agreed Scope</p>
                    <p className="mt-1 text-grey">{p.agreed_scope}</p>
                  </div>
                  <div className="rounded-xl bg-cream p-3">
                    <p className="font-semibold text-dark">Progress ({p.progress_percent}%)</p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-sage">
                      <div
                        className="h-full bg-forest"
                        style={{ width: `${p.progress_percent}%` }}
                      />
                    </div>
                    {p.target_end_date && (
                      <p className="mt-1.5 text-grey">Target delivery: {p.target_end_date}</p>
                    )}
                  </div>
                </div>

                {p.project_milestones.filter((m) => m.client_visible).length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-dark">Milestones</h3>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {p.project_milestones
                        .filter((m) => m.client_visible)
                        .map((m) => (
                          <li
                            key={m.id}
                            className="flex items-center justify-between rounded-xl border border-border-subtle p-2.5 text-xs"
                          >
                            <span>{m.title}</span>
                            <Badge tone="neutral">{m.status}</Badge>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {p.project_deliverables.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-dark">Approved Deliverables</h3>
                    {p.project_deliverables.map((d) => (
                      <div
                        key={d.id}
                        className="rounded-xl border border-border-subtle bg-sage/40 p-3.5 text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <strong className="text-sm text-dark">{d.title}</strong>
                          <Badge tone={d.status === 'accepted' ? 'success' : 'terracotta'}>
                            {d.status.replace(/_/g, ' ')}
                          </Badge>
                        </div>
                        <p className="text-grey">{d.description}</p>
                        {d.status !== 'accepted' && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={feedbackMap[d.id] || ''}
                              onChange={(e) =>
                                setFeedbackMap((prev) => ({ ...prev, [d.id]: e.target.value }))
                              }
                              placeholder="Optional revision notes or sign-off comment..."
                              aria-label="Deliverable feedback"
                              className="min-h-9 flex-1 rounded-lg border border-border-subtle bg-surface px-3 text-xs"
                            />
                            <Button
                              size="sm"
                              onClick={() => handleCompanyDecision(d.id, 'accepted')}
                            >
                              Approve Deliverable
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCompanyDecision(d.id, 'revision_requested')}
                            >
                              Request Revision
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="text-base font-semibold text-dark">Service Enquiries</h2>
            {enquiries.length === 0 ? (
              <p className="mt-2 text-xs text-grey">No enquiries submitted yet.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {enquiries.map((e) => (
                  <li key={e.id} className="flex items-center justify-between rounded-xl bg-cream p-3">
                    <span className="font-medium text-dark">{e.project_title}</span>
                    <Badge tone="neutral">{e.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-dark">Invoices &amp; Payment Records</h2>
            {invoices.length === 0 ? (
              <p className="mt-2 text-xs text-grey">No invoices issued yet.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {invoices.map((inv) => (
                  <li
                    key={inv.id}
                    className="flex items-center justify-between rounded-xl bg-cream p-3"
                  >
                    <span>
                      <strong>{inv.invoice_number}</strong> · {inv.currency} {inv.amount}
                    </span>
                    <Badge tone={inv.status === 'paid' ? 'success' : 'terracotta'}>
                      {inv.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    );
  }

  // LEARNER / PROJECT PARTNER VIEW
  const assignments = (data?.assignments as {
    id: string;
    project_id: string;
    role_title: string;
    responsibilities: string;
    is_paid: boolean;
    agreed_compensation: number;
    currency: string;
    status: string;
    company_projects: {
      id: string;
      title: string;
      description: string;
      status: string;
      progress_percent: number;
      target_end_date: string | null;
    } | null;
  }[]) || [];
  const tasks = (data?.tasks as {
    id: string;
    project_id: string;
    title: string;
    description: string | null;
    due_date: string | null;
    status: string;
  }[]) || [];
  const submissions = (data?.submissions as {
    id: string;
    summary: string;
    status: string;
    project_reviews: { decision: string; feedback: string }[];
  }[]) || [];
  const compensation = (data?.compensation as {
    id: string;
    amount: number;
    currency: string;
    status: string;
    agreement_notes: string | null;
    company_projects: { title: string } | null;
  }[]) || [];

  const totalEarned = compensation
    .filter((c) => c.status === 'paid')
    .reduce((sum, c) => sum + Number(c.amount || 0), 0);
  const totalPending = compensation
    .filter((c) => c.status === 'pending' || c.status === 'processing')
    .reduce((sum, c) => sum + Number(c.amount || 0), 0);

  return (
    <div className="space-y-8">
      <div>
        <Badge tone="olive">Managed Project Execution</Badge>
        <h1 className="mt-2 text-2xl font-bold text-dark">
          LYCANOR Projects &amp; Partner Earnings
        </h1>
        <p className="mt-1 text-sm text-grey">
          Project partners are selected manually by LYCANOR administrators based on verified
          skills and quality history. Learning and practice remain distinct from paid client
          assignments.
        </p>
      </div>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      {/* Assigned Projects */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-dark">
          <FolderKanban className="h-5 w-5 text-forest" aria-hidden="true" />
          Assigned Projects ({assignments.length})
        </h2>
        {assignments.length === 0 ? (
          <Card>
            <p className="text-sm text-grey">
              You have no active project assignments yet. Keep completing learning roadmaps,
              practical assignments, and your skill-gap assessment so LYCANOR administrators can
              consider you for suitable upcoming projects.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {assignments.map((a) => (
              <Card key={a.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-dark">
                      {a.company_projects?.title || 'Managed Project'}
                    </h3>
                    <p className="text-xs font-medium text-olive">{a.role_title}</p>
                  </div>
                  <Badge tone={a.is_paid ? 'terracotta' : 'neutral'}>
                    {a.is_paid
                      ? `Paid (${a.currency} ${a.agreed_compensation})`
                      : 'Practice / Non-paid'}
                  </Badge>
                </div>
                <p className="text-xs text-grey">{a.responsibilities}</p>
                <div className="text-xs text-dark">
                  Project Status:{' '}
                  <strong>{(a.company_projects?.status || 'active').replace(/_/g, ' ')}</strong>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Tasks & Deliverable Submission */}
      {assignments.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="text-base font-semibold text-dark">Your Assigned Tasks</h2>
            {tasks.length === 0 ? (
              <p className="mt-2 text-xs text-grey">No individual tasks added yet.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {tasks.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between rounded-xl bg-cream p-3"
                  >
                    <div>
                      <p className="font-semibold text-dark">{t.title}</p>
                      {t.due_date && <p className="text-grey">Due: {t.due_date}</p>}
                    </div>
                    <Badge tone="neutral">{t.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-dark">Submit Project Work for Review</h2>
            <form onSubmit={handlePartnerSubmit} className="mt-3 space-y-3">
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                aria-label="Select assigned project"
                className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              >
                {assignments.map((a) => (
                  <option key={a.project_id} value={a.project_id}>
                    {a.company_projects?.title || a.project_id}
                  </option>
                ))}
              </select>
              <select
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                aria-label="Select task (optional)"
                className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              >
                <option value="">General project milestone</option>
                {tasks
                  .filter((t) => t.project_id === selectedProjectId)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
              </select>
              <input
                type="url"
                value={subGithub}
                onChange={(e) => setSubGithub(e.target.value)}
                placeholder="GitHub PR / Repository link (optional)"
                aria-label="GitHub link"
                className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
              <textarea
                rows={3}
                required
                minLength={10}
                value={subSummary}
                onChange={(e) => setSubSummary(e.target.value)}
                placeholder="Summarise completed work, testing notes, and any blockers..."
                aria-label="Submission summary"
                className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
              />
              <Button type="submit" loading={submitting}>
                Submit to LYCANOR Review
              </Button>
            </form>
          </Card>
        </div>
      )}

      {/* Submission Feedback */}
      {submissions.length > 0 && (
        <Card>
          <h2 className="text-base font-semibold text-dark">Internal Quality Reviews</h2>
          <div className="mt-3 space-y-2 text-xs">
            {submissions.map((s) => (
              <div key={s.id} className="rounded-xl bg-cream p-3">
                <div className="flex justify-between">
                  <span className="font-medium text-dark">{s.summary}</span>
                  <Badge tone={s.status === 'approved' ? 'success' : 'neutral'}>{s.status}</Badge>
                </div>
                {s.project_reviews?.[0] && (
                  <p className="mt-1 text-olive">
                    <CheckCircle2 className="mr-1 inline h-3 w-3" aria-hidden="true" />
                    Reviewer: {s.project_reviews[0].feedback}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Earnings & Compensation Dashboard */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
            <IndianRupee className="h-5 w-5 text-dark" aria-hidden="true" />
            Project Partner Earnings Dashboard
          </h2>
          <span className="text-xs text-grey">
            Eligible paid client assignments only · Subject to written partner agreements
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-cream p-4">
            <p className="text-xs text-grey">Paid Earnings</p>
            <p className="mt-1 text-xl font-bold text-forest">INR {totalEarned.toFixed(2)}</p>
          </div>
          <div className="rounded-xl bg-cream p-4">
            <p className="text-xs text-grey">Pending Payouts</p>
            <p className="mt-1 text-xl font-bold text-dark">INR {totalPending.toFixed(2)}</p>
          </div>
          <div className="rounded-xl bg-cream p-4">
            <p className="text-xs text-grey">Paid Assignments</p>
            <p className="mt-1 text-xl font-bold text-dark">{compensation.length}</p>
          </div>
        </div>
        {compensation.length > 0 && (
          <ul className="space-y-2 text-xs">
            {compensation.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-border-subtle p-3"
              >
                <span>
                  <strong>{c.company_projects?.title || 'Client Project'}</strong> · {c.currency}{' '}
                  {c.amount}
                </span>
                <Badge tone={c.status === 'paid' ? 'success' : 'terracotta'}>{c.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
