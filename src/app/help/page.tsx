import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { HelpClient } from '@/components/help/HelpClient';

export const dynamic = 'force-dynamic';

export default async function HelpPage() {
  const ctx = await getCurrentUserContext();

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <HelpClient authenticated={ctx.authenticated && ctx.emailVerified} />
      </div>
    </AppShell>
  );
}
