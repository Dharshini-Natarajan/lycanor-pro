import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';

export default function TermsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Card padding="lg" className="space-y-6">
          <h1 className="text-3xl font-bold text-dark">Terms and Conditions</h1>
          <p className="text-sm text-grey">Effective Date: 2026 · LYCANOR Platform Governance</p>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">1. Platform Nature &amp; Operating Model</h2>
            <p>
              LYCANOR provides free structured learning roadmaps, AI-assisted study tools,
              practical skill evaluations, and managed technology project delivery. LYCANOR is not
              a public freelancer marketplace or automated hiring portal. Companies contract with
              LYCANOR, and LYCANOR administrators manually select and coordinate internal project
              partners.
            </p>
          </section>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">2. Eligibility &amp; Minor Safeguards</h2>
            <p>
              Individuals must be at least 16 years old to register. Users aged 16–17 require
              parent or legal guardian consent and are subject to age-appropriate privacy and
              participation safeguards.
            </p>
          </section>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">3. No Employment or Earnings Guarantee</h2>
            <p>
              Completing learning paths, receiving AI preliminary feedback, or achieving skill-gap
              scores does not guarantee project assignments, employment, or earnings. Paid project
              assignments are governed by separate written partner agreements.
            </p>
          </section>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">4. Intellectual Property &amp; Confidentiality</h2>
            <p>
              Learners retain responsibility for original submissions and must not upload
              copyrighted third-party materials without permission. Project partners must uphold
              strict confidentiality regarding client requirements and internal deliverables.
            </p>
          </section>
        </Card>
      </div>
    </AppShell>
  );
}
