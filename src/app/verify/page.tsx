import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { CertificateVerifyClient } from '@/components/achievements/CertificateVerifyClient';

export const dynamic = 'force-dynamic';

export default function VerifyCertificateIndexPage() {
  return (
    <AppShell workspaceLayout={false}>
      <CertificateVerifyClient />
    </AppShell>
  );
}
