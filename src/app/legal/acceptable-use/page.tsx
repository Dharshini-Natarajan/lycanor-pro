import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';

export default function AcceptableUsePage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Card padding="lg" className="space-y-6">
          <h1 className="text-3xl font-bold text-dark">Acceptable Use Policy</h1>
          <p className="text-sm text-grey">Effective Date: 2026 · LYCANOR Platform Safety &amp; Integrity</p>

          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">1. Authorised Access &amp; Security Hygiene</h2>
            <p>
              Users may only access features, workspaces, APIs, and files explicitly permitted for
              their role. Probing endpoints, attempting privilege escalation, scraping private
              learner records, or tampering with rate limits or storage paths is strictly prohibited.
            </p>
          </section>

          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">2. Authentic Work &amp; Non-Circumvention</h2>
            <p>
              Submitted projects, GitHub repositories, code uploads, and capstone demonstrations must
              represent genuine work by the submitting member. Companies and learners may not
              circumvent LYCANOR project governance to solicit unauthorised external engagements or
              harvest contact data.
            </p>
          </section>

          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">3. AI Study Tools &amp; Source Respect</h2>
            <p>
              Lyca AI, Notes Summariser, and Video Summariser must be used responsibly for learning.
              Do not upload confidential third-party source material, bypass external video platform
              DRM/access controls, or submit deceptive outputs as verified credentials.
            </p>
          </section>

          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">4. Enforcement</h2>
            <p>
              Violations may result in post removal, revocation of certificates or privileges, or
              account restriction/deactivation audited by LYCANOR administrators.
            </p>
          </section>
        </Card>
      </div>
    </AppShell>
  );
}
