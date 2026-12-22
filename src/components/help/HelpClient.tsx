'use client';

import React, { useEffect, useState } from 'react';
import { HelpCircle, LifeBuoy } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

const HELP_GUIDES = [
  {
    title: 'Getting Started & Registration',
    body: 'Choose Individual Account (16+ years) for free learning and project opportunities, or Company Account to submit service enquiries and track managed delivery.',
  },
  {
    title: 'Email Verification & Password Recovery',
    body: 'Unverified accounts cannot access protected workspaces. Use /auth/verify to resend verification links or /auth/forgot-password to reset a forgotten password.',
  },
  {
    title: 'Personalised Roadmaps & Pacing',
    body: 'Each skill pathway begins with a brief assessment and adapts between Guided, Balanced, and Accelerated modes without labelling learners.',
  },
  {
    title: 'Study Studio & Lyca Assistant',
    body: 'Upload PDF, DOCX, or TXT notes, paste accessible video transcripts, create spaced-repetition flashcards, and ask Lyca to guide your reasoning.',
  },
  {
    title: 'Assessments & Skill-Gap Analysis',
    body: 'Submit practical builds, GitHub links, and explanations. Scores across the 8 dimensions reflect documented evidence and support human review requests.',
  },
  {
    title: 'Company Enquiries & Managed Delivery',
    body: 'Companies submit project requirements via Services. LYCANOR plans scope, manually selects verified project partners internally, and delivers quality-checked results.',
  },
];

interface TicketRow {
  id: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  created_at: string;
  ticket_messages: { id: string; body: string; is_admin_reply: boolean; created_at: string }[];
}

export function HelpClient({ authenticated }: { authenticated: boolean }) {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [category, setCategory] = useState('Learning & Roadmaps');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadTickets = async () => {
    if (!authenticated) return;
    const res = await fetch('/api/support');
    if (res.ok) {
      const json = (await res.json()) as { tickets?: TicketRow[] };
      setTickets(json.tickets || []);
    }
  };

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    fetch('/api/support')
      .then((res) => (res.ok ? res.json() : { tickets: [] }))
      .then((json: { tickets?: TicketRow[] }) => {
        if (active) setTickets(json.tickets || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [authenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_ticket',
          category,
          subject,
          description,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not submit ticket.' });
        return;
      }
      setSubject('');
      setDescription('');
      setStatusMsg({ tone: 'success', text: 'Support ticket created.' });
      await loadTickets();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-dark">
          <HelpCircle className="h-6 w-6 text-forest" aria-hidden="true" />
          LYCANOR Help &amp; Support Centre
        </h1>
        <p className="text-sm text-grey">
          Guides for learners, companies, Study Studio, payments, privacy, and support tickets.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {HELP_GUIDES.map((g) => (
          <Card key={g.title}>
            <h2 className="text-base font-semibold text-dark">{g.title}</h2>
            <p className="mt-1.5 text-xs text-grey">{g.body}</p>
          </Card>
        ))}
      </div>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card padding="lg" className="lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-dark">
            <LifeBuoy className="h-5 w-5 text-dark" aria-hidden="true" />
            Submit a Support Ticket
          </h2>
          {!authenticated ? (
            <p className="mt-3 text-sm text-grey">
              Sign in with your verified LYCANOR account to create and track support tickets.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label htmlFor="t-cat" className="block text-xs font-medium text-grey">
                  Category
                </label>
                <select
                  id="t-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                >
                  <option>Registration &amp; Verification</option>
                  <option>Learning &amp; Roadmaps</option>
                  <option>Study Studio &amp; Lyca</option>
                  <option>Project Submission &amp; Assessments</option>
                  <option>Company Service Enquiries</option>
                  <option>Payments &amp; Compensation</option>
                  <option>Privacy &amp; Security</option>
                </select>
              </div>
              <div>
                <label htmlFor="t-subj" className="block text-xs font-medium text-grey">
                  Subject
                </label>
                <input
                  id="t-subj"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="t-desc" className="block text-xs font-medium text-grey">
                  Describe the issue
                </label>
                <textarea
                  id="t-desc"
                  rows={4}
                  required
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
                />
              </div>
              <Button type="submit" loading={submitting}>
                Submit Ticket
              </Button>
            </form>
          )}
        </Card>

        <Card padding="lg" className="lg:col-span-7 space-y-3">
          <h2 className="text-lg font-semibold text-dark">Your Support Tickets ({tickets.length})</h2>
          {tickets.length === 0 ? (
            <p className="text-sm text-grey">No support tickets yet.</p>
          ) : (
            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-border-subtle bg-cream p-3.5 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-dark">{t.subject}</strong>
                    <Badge tone="olive">{t.status.replace(/_/g, ' ')}</Badge>
                  </div>
                  <p className="text-grey">{t.description}</p>
                  {(t.ticket_messages || []).map((m) => (
                    <div key={m.id} className="rounded-lg bg-surface p-2 text-dark">
                      <strong>{m.is_admin_reply ? 'LYCANOR Support' : 'You'}: </strong>
                      {m.body}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
