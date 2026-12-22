import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';

export default function CommunityGuidelinesPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Card padding="lg" className="space-y-6">
          <h1 className="text-3xl font-bold text-dark">
            Community Guidelines &amp; Acceptable Use Policy
          </h1>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">1. Respectful Learning Community</h2>
            <p>
              Posts, comments, and study demonstrations must remain constructive, original, and
              free from harassment, hate speech, spam, or misleading claims.
            </p>
          </section>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">2. Acceptable Use &amp; Security Ethics</h2>
            <p>
              Users may not attempt unauthorised access, automated scraping, bypassing access
              controls on videos/documents, or uploading malicious executables. Security testing
              services are performed strictly by qualified teams with explicit written client
              authorisation.
            </p>
          </section>
          <section className="space-y-2 text-sm text-dark">
            <h2 className="text-lg font-semibold">3. Moderation &amp; Reporting</h2>
            <p>
              Any member can report inappropriate posts or comments. Administrators review all
              reports, remove policy-violating content, and apply account restrictions where
              required.
            </p>
          </section>
        </Card>
      </div>
    </AppShell>
  );
}
