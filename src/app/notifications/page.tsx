import React from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { NotificationsClient } from '@/components/notifications/NotificationsClient';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) redirect('/');
  if (!ctx.authenticated) redirect('/auth/login');
  if (!ctx.emailVerified) redirect('/auth/verify');

  return (
    <AppShell requireVerified>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <NotificationsClient />
      </div>
    </AppShell>
  );
}
