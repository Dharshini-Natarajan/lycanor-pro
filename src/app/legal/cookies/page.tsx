import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';

export default function CookiesPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Card padding="lg" className="space-y-6">
          <h1 className="text-3xl font-bold text-dark">Cookie Policy</h1>
          <p className="text-sm text-dark">
            LYCANOR uses strictly necessary authentication cookies (for secure HTTP-only Supabase
            sessions) and optional local preference storage (light/dark theme selection). We do
            not sell personal data or deploy third-party advertising trackers. You can manage
            consent preferences inside Settings &gt; Privacy.
          </p>
        </Card>
      </div>
    </AppShell>
  );
}
