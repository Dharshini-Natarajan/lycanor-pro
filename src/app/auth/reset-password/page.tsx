'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LycanorLogo } from '@/components/brand/LycanorLogo';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { evaluatePasswordStrength } from '@/lib/security/validation';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!strength.valid) {
      setError('Password must be 12+ characters with at least 3 character types.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, confirmPassword }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not update password.');
        return;
      }
      router.push('/home');
      router.refresh();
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
          <h1 className="text-2xl font-bold text-dark">Choose a new password</h1>
          <p className="mt-1 text-sm text-grey">
            Minimum 12 characters with mixed character classes.
          </p>

          {error && (
            <Alert tone="error" className="mt-4">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="new-pw" className="block text-sm font-medium text-dark">
                New password
              </label>
              <input
                id="new-pw"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
              />
              <p className="mt-1 text-xs text-grey">Strength: {strength.label}</p>
            </div>
            <div>
              <label htmlFor="confirm-new-pw" className="block text-sm font-medium text-dark">
                Confirm new password
              </label>
              <input
                id="confirm-new-pw"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Update password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
