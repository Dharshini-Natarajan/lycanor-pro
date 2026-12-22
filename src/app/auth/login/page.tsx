'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { createClient, isSupabasePublicConfigured } from '@/lib/supabase/client';
import { LycanorLogo } from '@/components/brand/LycanorLogo';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    if (!isSupabasePublicConfigured()) {
      setError('Authentication backend is not configured yet.');
      return;
    }
    setOauthLoading(true);
    try {
      const supabase = createClient();
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/home`,
        },
      });
      if (oauthErr) {
        if (oauthErr.message.toLowerCase().includes('provider')) {
          setError(
            'Google sign-in is not enabled in your Supabase Auth Dashboard yet. Enable Google under Authentication > Providers and allow /auth/callback in Redirect URLs.'
          );
        } else {
          setError(oauthErr.message);
        }
        setOauthLoading(false);
      }
    } catch {
      setError('Unable to initiate Google authentication right now.');
      setOauthLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        redirectTo?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || 'Unable to sign in.');
        return;
      }

      router.push(data.redirectTo || '/home');
      router.refresh();
    } catch {
      setError('Network error while signing in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--ly-bg)] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/">
            <LycanorLogo />
          </Link>
          <Link href="/auth/signup" className="text-sm font-medium text-forest hover:underline">
            Create account
          </Link>
        </div>

        <Card padding="lg">
          <div className="flex items-center gap-2 text-forest">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-dark">Sign in to LYCANOR</h1>
          </div>
          <p className="mt-1 text-sm text-grey">
            Access your learning roadmaps, Study Studio, company projects, or admin console.
          </p>

          {error && (
            <Alert tone="error" className="mt-5">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-dark">
                Email
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-sm font-medium text-dark">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="inline-flex items-center gap-1 text-xs font-medium text-olive hover:underline cursor-pointer"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Show
                    </>
                  )}
                </button>
              </div>
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-forest"
                />
                Remember me
              </label>
              <Link href="/auth/forgot-password" className="font-medium text-forest hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" size="lg" loading={loading} className="w-full">
              Sign in
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-grey">
            <span className="h-px flex-1 bg-border-subtle" />
            <span>or</span>
            <span className="h-px flex-1 bg-border-subtle" />
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            loading={oauthLoading}
            onClick={handleGoogleSignIn}
            className="w-full"
          >
            Continue with Google
          </Button>
        </Card>
      </div>
    </div>
  );
}
