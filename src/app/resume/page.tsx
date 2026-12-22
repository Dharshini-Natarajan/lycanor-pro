import React from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { isAiConfigured } from '@/lib/ai/provider';
import { ResumeTailorClient } from '@/components/resume/ResumeTailorClient';

export const dynamic = 'force-dynamic';

export default async function ResumePage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) redirect('/');
  if (!ctx.authenticated) redirect('/auth/login');
  if (!ctx.emailVerified) redirect('/auth/verify');

  const ai = isAiConfigured();

  return (
    <AppShell requireVerified>
      <ResumeTailorClient aiConfigured={ai.configured} />
    </AppShell>
  );
}
