'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

interface VerifiedCertificate {
  certificate_code: string;
  recipient_name: string;
  title: string;
  achievement_type: string;
  description: string;
  issued_at: string;
  issued_by_name: string;
  verification_status: 'valid' | 'revoked';
}

export function CertificateVerifyClient({ initialCode = '' }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [checkedCode, setCheckedCode] = useState<string | null>(initialCode || null);
  const [result, setResult] = useState<{
    found: boolean;
    valid: boolean;
    certificate: VerifiedCertificate | null;
    error?: string;
  } | null>(null);

  const runVerify = useCallback(async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setCheckedCode(clean);
    try {
      const res = await fetch(`/api/certificates/verify?code=${encodeURIComponent(clean)}`);
      const json = (await res.json()) as {
        found?: boolean;
        valid?: boolean;
        certificate?: VerifiedCertificate | null;
        error?: string;
      };
      setResult({
        found: Boolean(json.found),
        valid: Boolean(json.valid),
        certificate: json.certificate ?? null,
        error: json.error,
      });
    } catch {
      setResult({
        found: false,
        valid: false,
        certificate: null,
        error: 'Network error while verifying certificate.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (initialCode) {
      Promise.resolve().then(() => {
        if (active) void runVerify(initialCode);
      });
    }
    return () => {
      active = false;
    };
  }, [initialCode, runVerify]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runVerify(code);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-10 px-4">
      <div className="text-center space-y-2">
        <Badge tone="olive">Official Credential Verification</Badge>
        <h1 className="text-3xl font-bold text-dark">Verify a LYCANOR Certificate</h1>
        <p className="text-sm text-grey">
          Enter the unique Certificate ID printed on a LYCANOR certificate (e.g.{' '}
          <code>LYC-2026-A1B2C3D4</code>) to verify authenticity directly against our registry.
        </p>
      </div>

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-3">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="LYC-2026-XXXXXXXX"
            aria-label="Certificate ID"
            className="min-h-11 flex-1 rounded-xl border border-border-subtle bg-surface px-4 font-mono text-sm uppercase"
          />
          <Button type="submit" loading={loading}>
            <Search className="h-4 w-4" aria-hidden="true" />
            Verify Certificate
          </Button>
        </form>
      </Card>

      {result?.error && <Alert tone="error">{result.error}</Alert>}

      {result && !result.error && checkedCode && (
        <Card padding="lg" className="space-y-4">
          {!result.found || !result.certificate ? (
            <div className="flex items-start gap-3 text-dark">
              <ShieldAlert className="h-6 w-6 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-dark">
                  Certificate Not Found ({checkedCode})
                </h2>
                <p className="mt-1 text-xs text-grey">
                  No issued LYCANOR certificate matches this ID. Check the characters carefully and try again.
                </p>
              </div>
            </div>
          ) : result.valid ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
                <div className="flex items-center gap-2 text-dark">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                  <h2 className="text-lg font-bold">Authentic Verified Certificate</h2>
                </div>
                <Badge tone="success">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> VALID
                </Badge>
              </div>
              <dl className="grid gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-xs text-grey">Recipient Name</dt>
                  <dd className="font-bold text-dark">{result.certificate.recipient_name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-grey">Certificate ID</dt>
                  <dd className="font-mono font-bold text-forest">
                    {result.certificate.certificate_code}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-grey">Achievement</dt>
                  <dd className="font-bold text-dark">{result.certificate.title}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-grey">Description</dt>
                  <dd className="text-xs text-dark">{result.certificate.description}</dd>
                </div>
                <div>
                  <dt className="text-xs text-grey">Date Issued</dt>
                  <dd className="text-xs font-medium text-dark">
                    {new Date(result.certificate.issued_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-grey">Issuing Authority</dt>
                  <dd className="text-xs font-medium text-dark">
                    {result.certificate.issued_by_name}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <Alert tone="error" title="Certificate Revoked">
              Certificate {result.certificate.certificate_code} exists in the registry but is marked
              as revoked.
            </Alert>
          )}
        </Card>
      )}
    </div>
  );
}
