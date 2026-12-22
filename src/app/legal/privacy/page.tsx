import React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';

export default function PrivacyPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Card padding="lg" className="space-y-6">
          <h1 className="text-3xl font-bold text-dark">Privacy Policy</h1>
          <p className="text-sm text-grey">
            Compliant with applicable Indian data-protection principles (Digital Personal Data
            Protection Act, 2023) and strict role-isolation standards.
          </p>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">1. Personal Data We Collect</h2>
            <p>
              We collect only the data necessary to run your account, learning progress, Study
              Studio library, service enquiries, and managed project coordination: name, verified
              email, date of birth (for age verification), country, optional profile portfolio
              fields, study records, and authorised project submissions.
            </p>
          </section>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">2. Protection from Unauthorised Browsing</h2>
            <p>
              Companies using LYCANOR cannot browse private learner profiles, contact details,
              internal skill evaluations, or internal workforce assignments. Personal notes and
              Study Studio uploads are stored in private buckets isolated per user.
            </p>
          </section>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">3. Data Principal Rights (Export &amp; Deletion)</h2>
            <p>
              You may withdraw consent, export your personal data, or request permanent account
              deletion at any time from{' '}
              <Link href="/settings#privacy" className="font-medium text-forest underline">
                Settings &gt; Privacy
              </Link>
              . Minor user records receive heightened safeguards and do not receive behavioural
              profiling or marketing communications.
            </p>
          </section>
        </Card>
      </div>
    </AppShell>
  );
}
