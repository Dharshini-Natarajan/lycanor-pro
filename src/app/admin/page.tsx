import React from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { AdminControlClient } from '@/components/admin/AdminControlClient';
import { Alert } from '@/components/ui/Alert';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) redirect('/');
  if (!ctx.authenticated) redirect('/auth/login');
  if (!ctx.emailVerified) redirect('/auth/verify');

  if (ctx.role !== 'admin') {
    return (
      <AppShell requireVerified>
        <div className="mx-auto max-w-2xl px-4 py-12">
          <Alert tone="error" title="Access Denied (403)">
            Only authorised LYCANOR administrators can access the Administrator Control Centre.
          </Alert>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell requireVerified>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AdminControlClient />
      </div>
    </AppShell>
  );
}
