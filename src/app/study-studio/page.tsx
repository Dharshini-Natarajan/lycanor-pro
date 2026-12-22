import React from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { isAiConfigured } from '@/lib/ai/provider';
import { StudyStudioClient } from '@/components/studio/StudyStudioClient';

export const dynamic = 'force-dynamic';

export default async function StudyStudioPage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) redirect('/');
  if (!ctx.authenticated) redirect('/auth/login');
  if (!ctx.emailVerified) redirect('/auth/verify');

  const aiConfig = isAiConfigured();

  return (
    <AppShell requireVerified>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <StudyStudioClient aiConfigured={aiConfig.configured} aiProvider={aiConfig.provider} />
      </div>
    </AppShell>
  );
}
