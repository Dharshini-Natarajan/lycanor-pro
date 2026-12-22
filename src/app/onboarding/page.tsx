import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUserContext } from '@/lib/auth/session';
import { AppShell } from '@/components/layout/AppShell';
import { OnboardingClient } from '@/components/onboarding/OnboardingClient';

export const dynamic = 'force-dynamic';

export default async function OnboardingPage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated) {
    redirect('/auth/login');
  }
  if (!ctx.emailVerified) {
    redirect('/auth/verify');
  }

  return (
    <AppShell requireVerified>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <OnboardingClient
          role={ctx.role || 'learner'}
          initialName={ctx.profile?.full_name || ctx.company?.company_name || ''}
          initialCompany={ctx.company}
        />
      </div>
    </AppShell>
  );
}
