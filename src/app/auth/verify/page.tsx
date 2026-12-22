'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MailCheck } from 'lucide-react';
import { LycanorLogo } from '@/components/brand/LycanorLogo';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

function VerifyContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') || '';
  const urlError = searchParams.get('error');

  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    urlError === 'expired_or_invalid'
      ? 'Your verification link has expired or is invalid. Enter your email below to request a new link.'
      : urlError === 'missing_code'
      ? 'Verification token was missing from the callback URL.'
      : null
  );

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not resend verification email.');
      } else {
        setMessage(json.message || 'Verification email sent.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card padding="lg">
      <div className="flex items-center gap-2.5 text-forest">
        <MailCheck className="h-6 w-6" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-dark">Email Verification</h1>
      </div>
      <p className="mt-2 text-sm text-grey">
        Unverified accounts cannot access protected LYCANOR workspaces. Check your inbox (and
        spam folder) for your verification link.
      </p>

      {error && (
        <Alert tone="error" className="mt-4">
          {error}
        </Alert>
      )}
      {message && (
        <Alert tone="success" className="mt-4">
          {message}
        </Alert>
      )}

      <form onSubmit={handleResend} className="mt-6 space-y-4">
        <div>
          <label htmlFor="verify-email" className="block text-sm font-medium text-dark">
            Account email address
          </label>
          <input
            id="verify-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
          />
        </div>
        <Button type="submit" loading={loading} className="w-full">
          Resend verification email
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4 text-sm">
        <Link href="/auth/login" className="font-medium text-forest hover:underline">
          Back to Sign in
        </Link>
        <Link href="/help" className="text-grey hover:text-dark">
          Need verification help?
        </Link>
      </div>
    </Card>
  );
}

export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-[var(--ly-bg)] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-md">
        <div className="mb-8">
          <Link href="/">
            <LycanorLogo />
          </Link>
        </div>
        <Suspense fallback={<Card padding="lg">Loading verification status...</Card>}>
          <VerifyContent />
        </Suspense>
      </div>
    </div>
  );
}
