import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { SERVICE_DEPARTMENTS } from '@/data/services-catalog';
import { ServicesDirectoryClient } from '@/components/services/ServicesDirectoryClient';

export const dynamic = 'force-dynamic';

export default async function ServicesPage() {
  const ctx = await getCurrentUserContext();

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ServicesDirectoryClient
          departments={SERVICE_DEPARTMENTS}
          defaultContactName={ctx.company?.contact_person || ctx.profile?.full_name || ''}
          defaultContactEmail={ctx.company?.business_email || ctx.email || ''}
          defaultCompanyName={ctx.company?.company_name || ''}
        />
      </div>
    </AppShell>
  );
}
