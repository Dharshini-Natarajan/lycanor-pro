import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { CertificateVerifyClient } from '@/components/achievements/CertificateVerifyClient';

export const dynamic = 'force-dynamic';

export default async function VerifyCertificateByCodePage(props: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await props.params;

  return (
    <AppShell workspaceLayout={false}>
      <CertificateVerifyClient initialCode={decodeURIComponent(code)} />
    </AppShell>
  );
}
