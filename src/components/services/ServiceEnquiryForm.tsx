'use client';

import React, { useState } from 'react';
import type { ServiceDepartment } from '@/data/services-catalog';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

export function ServiceEnquiryForm({
  departments,
  initialDepartmentSlug,
  defaultContactName,
  defaultContactEmail,
  defaultCompanyName,
}: {
  departments: ServiceDepartment[];
  initialDepartmentSlug: string;
  defaultContactName: string;
  defaultContactEmail: string;
  defaultCompanyName: string;
}) {
  const [departmentSlug, setDepartmentSlug] = useState(initialDepartmentSlug);
  const [contactName, setContactName] = useState(defaultContactName);
  const [contactEmail, setContactEmail] = useState(defaultContactEmail);
  const [companyName, setCompanyName] = useState(defaultCompanyName);
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [expectedDeliverables, setExpectedDeliverables] = useState('');
  const [budgetRange, setBudgetRange] = useState('INR 50,000 – 1,50,000');
  const [expectedTimeline, setExpectedTimeline] = useState('4–6 weeks');
  const [referenceNotes, setReferenceNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/services/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName,
          contactEmail,
          companyName,
          serviceDepartmentSlug: departmentSlug,
          projectTitle,
          projectDescription,
          expectedDeliverables,
          budgetRange,
          expectedTimeline,
          referenceNotes,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; id?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ tone: 'error', text: json.error || 'Could not submit enquiry.' });
        return;
      }
      setFeedback({
        tone: 'success',
        text: `Enquiry received (Ref: ${json.id}). A LYCANOR administrator will review requirements and follow up directly.`,
      });
      setProjectTitle('');
      setProjectDescription('');
      setExpectedDeliverables('');
      setReferenceNotes('');
    } catch {
      setFeedback({ tone: 'error', text: 'Network error submitting enquiry.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card padding="lg">
      <h2 className="text-xl font-bold text-dark">Submit a Project &amp; Service Enquiry</h2>
      <p className="mt-1 text-sm text-grey">
        Requirements are reviewed manually by LYCANOR administrators. We coordinate scoping,
        quotations, internal talent selection, and delivery.
      </p>

      {feedback && (
        <Alert tone={feedback.tone} className="mt-4">
          {feedback.text}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="enq-dept" className="block text-sm font-medium text-dark">
            Service department
          </label>
          <select
            id="enq-dept"
            value={departmentSlug}
            onChange={(e) => setDepartmentSlug(e.target.value)}
            className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-dark"
          >
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {String(d.departmentNumber).padStart(2, '0')} — {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enq-company" className="block text-sm font-medium text-dark">
              Company / Organisation name
            </label>
            <input
              id="enq-company"
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-dark"
            />
          </div>
          <div>
            <label htmlFor="enq-contact" className="block text-sm font-medium text-dark">
              Contact person
            </label>
            <input
              id="enq-contact"
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-dark"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enq-email" className="block text-sm font-medium text-dark">
              Business email
            </label>
            <input
              id="enq-email"
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-dark"
            />
          </div>
          <div>
            <label htmlFor="enq-title" className="block text-sm font-medium text-dark">
              Project title
            </label>
            <input
              id="enq-title"
              type="text"
              required
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g. Customer Portal & Analytics Dashboard"
              className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-dark"
            />
          </div>
        </div>

        <div>
          <label htmlFor="enq-desc" className="block text-sm font-medium text-dark">
            Project description &amp; goals
          </label>
          <textarea
            id="enq-desc"
            rows={4}
            required
            minLength={15}
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-sm text-dark"
          />
        </div>

        <div>
          <label htmlFor="enq-deliv" className="block text-sm font-medium text-dark">
            Expected deliverables
          </label>
          <textarea
            id="enq-deliv"
            rows={2}
            required
            value={expectedDeliverables}
            onChange={(e) => setExpectedDeliverables(e.target.value)}
            placeholder="e.g. Web app, admin panel, technical documentation, handover"
            className="mt-1.5 w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-sm text-dark"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enq-budget" className="block text-sm font-medium text-dark">
              Estimated budget range
            </label>
            <input
              id="enq-budget"
              type="text"
              required
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-dark"
            />
          </div>
          <div>
            <label htmlFor="enq-timeline" className="block text-sm font-medium text-dark">
              Expected timeline
            </label>
            <input
              id="enq-timeline"
              type="text"
              required
              value={expectedTimeline}
              onChange={(e) => setExpectedTimeline(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-dark"
            />
          </div>
        </div>

        <div>
          <label htmlFor="enq-ref" className="block text-sm font-medium text-dark">
            Reference links or brief URL (optional)
          </label>
          <input
            id="enq-ref"
            type="text"
            value={referenceNotes}
            onChange={(e) => setReferenceNotes(e.target.value)}
            placeholder="Link to RFP, Figma, or notes"
            className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-dark"
          />
        </div>

        <Button type="submit" size="lg" loading={submitting} className="w-full">
          Submit Service Enquiry to LYCANOR
        </Button>
      </form>
    </Card>
  );
}
