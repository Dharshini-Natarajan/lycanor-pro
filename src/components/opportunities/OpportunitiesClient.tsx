'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, Calendar, CheckCircle2, ShieldCheck, Target } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import type { UserRole } from '@/lib/auth/session';

interface OpportunityRow {
  id: string;
  title: string;
  opportunity_type: 'project' | 'internship' | 'job';
  description: string;
  required_skills: string[];
  eligibility_criteria: string;
  deadline: string | null;
  status: string;
}

interface InterestRow {
  id: string;
  opportunity_id: string;
  status: string;
  statement: string;
}

export function OpportunitiesClient({ role }: { role: UserRole }) {
  const [opportunities, setOpportunities] = useState<OpportunityRow[]>([]);
  const [interests, setInterests] = useState<InterestRow[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'project' | 'internship' | 'job'>('all');
  const [activeOpp, setActiveOpp] = useState<OpportunityRow | null>(null);
  const [statement, setStatement] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  const load = async () => {
    const res = await fetch('/api/opportunities');
    if (res.ok) {
      const json = (await res.json()) as {
        opportunities?: OpportunityRow[];
        interests?: InterestRow[];
      };
      setOpportunities(json.opportunities || []);
      setInterests(json.interests || []);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/opportunities')
      .then((r) => (r.ok ? r.json() : { opportunities: [], interests: [] }))
      .then((json: { opportunities?: OpportunityRow[]; interests?: InterestRow[] }) => {
        if (active) {
          setOpportunities(json.opportunities || []);
          setInterests(json.interests || []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmitInterest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOpp) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/opportunities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'express_interest',
          opportunityId: activeOpp.id,
          statement,
          portfolioLink,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not submit expression of interest.' });
        return;
      }
      setActiveOpp(null);
      setStatement('');
      setPortfolioLink('');
      setStatusMsg({
        tone: 'success',
        text: 'Expression of interest submitted to LYCANOR administration for manual review.',
      });
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const visible = opportunities.filter(
    (o) => filterType === 'all' || o.opportunity_type === filterType
  );
  const interestByOpp = new Map(interests.map((i) => [i.opportunity_id, i]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="forest">Admin-Managed Ecosystem</Badge>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-dark">
            <Target className="h-6 w-6 text-forest" aria-hidden="true" />
            LYCANOR Opportunities
          </h1>
          <p className="text-sm text-grey">
            Curated project, internship, and role opportunities published by LYCANOR administration.
            All partner selection is manually reviewed—never automated bidding.
          </p>
        </div>

        {role === 'company' ? (
          <Link
            href="/services#enquiry"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white"
          >
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            Submit Requirement to Admin
          </Link>
        ) : role === 'admin' ? (
          <Link
            href="/admin"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white"
          >
            Manage in Admin Centre
          </Link>
        ) : null}
      </div>

      <Alert tone="info">
        <span className="flex items-center gap-2 text-xs">
          <ShieldCheck className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
          Confidential client information is always protected. LYCANOR administrators review your
          verified practical work and manually assign suitable individuals.
        </span>
      </Alert>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      <div className="flex flex-wrap gap-2">
        {(['all', 'project', 'internship', 'job'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterType(t)}
            className={`min-h-10 rounded-xl border px-4 text-xs font-semibold capitalize cursor-pointer ${
              filterType === t
                ? 'border-forest bg-forest text-white'
                : 'border-border-subtle bg-surface text-dark hover:bg-sage/60'
            }`}
          >
            {t === 'all' ? 'All Opportunities' : `${t}s`}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <Card padding="lg" className="text-center py-12">
          <Target className="mx-auto h-10 w-10 text-forest/50" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-dark">
            No open opportunities published right now
          </h2>
          <p className="mt-1 text-xs text-grey">
            Continue completing your learning roadmaps and practical projects so LYCANOR
            administrators can match you when new client opportunities are published.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((opp) => {
            const myInterest = interestByOpp.get(opp.id);
            return (
              <Card key={opp.id} hoverable className="flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      tone={
                        opp.opportunity_type === 'project'
                          ? 'aqua'
                          : opp.opportunity_type === 'internship'
                          ? 'yellow'
                          : 'forest'
                      }
                    >
                      {opp.opportunity_type}
                    </Badge>
                    {opp.deadline && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-grey">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        Apply by {opp.deadline}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-dark">{opp.title}</h2>
                  <p className="text-xs text-grey">{opp.description}</p>
                  <p className="rounded-xl bg-cream p-2.5 text-xs text-dark">
                    <strong>Eligibility:</strong> {opp.eligibility_criteria}
                  </p>
                  {opp.required_skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {opp.required_skills.map((s) => (
                        <Badge key={s} tone="neutral">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {role !== 'company' && (
                  <div className="border-t border-border-subtle pt-3">
                    {myInterest ? (
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
                          <CheckCircle2 className="h-4 w-4 text-dark" aria-hidden="true" />
                          Interest Status: {myInterest.status}
                        </span>
                      </div>
                    ) : (
                      <Button size="sm" onClick={() => setActiveOpp(opp)}>
                        Express Interest
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(activeOpp)}
        onClose={() => setActiveOpp(null)}
        title={`Express Interest: ${activeOpp?.title || ''}`}
        description="Your submission goes directly to LYCANOR administration for manual review."
      >
        <form onSubmit={handleSubmitInterest} className="space-y-3">
          <div>
            <label htmlFor="opp-stmt" className="block text-xs font-medium text-dark">
              Why are you a strong fit? (mention completed LYCANOR projects or verified skills)
            </label>
            <textarea
              id="opp-stmt"
              rows={4}
              required
              minLength={10}
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="opp-link" className="block text-xs font-medium text-dark">
              GitHub or Portfolio link (optional)
            </label>
            <input
              id="opp-link"
              type="url"
              value={portfolioLink}
              onChange={(e) => setPortfolioLink(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setActiveOpp(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit to Administration
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
