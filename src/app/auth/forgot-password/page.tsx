'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { LycanorLogo } from '@/components/brand/LycanorLogo';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not process request.');
      } else {
        setMessage(json.message || 'Reset link sent.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--ly-bg)] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-md">
        <div className="mb-8">
          <Link href="/">
            <LycanorLogo />
          </Link>
        </div>
        <Card padding="lg">
          <h1 className="text-2xl font-bold text-dark">Reset your password</h1>
          <p className="mt-1 text-sm text-grey">
            Enter your verified email address and we will send a secure password recovery link.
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

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-dark">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Send reset link
            </Button>
          </form>

          <p className="mt-5 text-center text-sm">
            <Link href="/auth/login" className="font-medium text-forest hover:underline">
              Return to Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
