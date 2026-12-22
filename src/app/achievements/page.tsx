import React from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { AchievementsClient } from '@/components/achievements/AchievementsClient';

export const dynamic = 'force-dynamic';

export default async function AchievementsPage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) redirect('/');
  if (!ctx.authenticated) redirect('/auth/login');
  if (!ctx.emailVerified) redirect('/auth/verify');

  return (
    <AppShell requireVerified>
      <AchievementsClient />
    </AppShell>
  );
}
