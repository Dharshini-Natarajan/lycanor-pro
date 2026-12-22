import React from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { MessagesClient } from '@/components/messages/MessagesClient';

export const dynamic = 'force-dynamic';

export default async function MessagesPage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) redirect('/');
  if (!ctx.authenticated || !ctx.userId) redirect('/auth/login');
  if (!ctx.emailVerified) redirect('/auth/verify');

  return (
    <AppShell requireVerified>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <MessagesClient currentUserId={ctx.userId} role={ctx.role || 'learner'} />
      </div>
    </AppShell>
  );
}
