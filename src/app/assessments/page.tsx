import React from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { isAiConfigured } from '@/lib/ai/provider';
import { AssessmentsClient } from '@/components/assessments/AssessmentsClient';

export const dynamic = 'force-dynamic';

export default async function AssessmentsPage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) redirect('/');
  if (!ctx.authenticated) redirect('/auth/login');
  if (!ctx.emailVerified) redirect('/auth/verify');
  if (ctx.role === 'company') redirect('/projects');

  const ai = isAiConfigured();

  return (
    <AppShell requireVerified>
      <div className="mx-auto max-w-6xl">
        <AssessmentsClient
          aiConfigured={ai.configured}
          initialSkills={ctx.profile?.skills || []}
          initialTargetRole={ctx.profile?.target_role || ''}
        />
      </div>
    </AppShell>
  );
}
