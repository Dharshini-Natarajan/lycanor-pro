'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, Lock, ShieldAlert, SunMoon, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useTheme, type ThemeMode } from '@/components/ui/ThemeProvider';
import { createClient, isSupabasePublicConfigured } from '@/lib/supabase/client';
import type { UserProfile } from '@/lib/auth/session';

export function SettingsClient({ profile }: { profile: UserProfile | null }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  const [learningMode, setLearningMode] = useState<'guided' | 'balanced' | 'accelerated'>(
    'balanced'
  );
  const [dailyTarget, setDailyTarget] = useState(60);
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [reminderTime, setReminderTime] = useState('19:00');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [inAppNotifs, setInAppNotifs] = useState(true);
  const [learningReminders, setLearningReminders] = useState(true);
  const [projectNotifs, setProjectNotifs] = useState(true);
  const [communityNotifs, setCommunityNotifs] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [postVis, setPostVis] = useState<'public' | 'community' | 'private'>('community');

  // Security
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [sessions, setSessions] = useState<
    { id: string; device_label: string; last_active_at: string; revoked_at: string | null }[]
  >([]);
  const [mfaQr, setMfaQr] = useState<string | null>(null);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/settings');
      if (!res.ok) return;
      const json = (await res.json()) as {
        settings: Record<string, unknown> | null;
        sessions: typeof sessions;
      };
      if (json.settings) {
        const s = json.settings;
        setLearningMode((s.learning_mode as typeof learningMode) || 'balanced');
        setDailyTarget(Number(s.daily_study_target_minutes || 60));
        setPreferredLanguage(String(s.preferred_language || 'English'));
        setReminderTime(String(s.reminder_time || '19:00'));
        setEmailNotifs(Boolean(s.email_notifications ?? true));
        setInAppNotifs(Boolean(s.in_app_notifications ?? true));
        setLearningReminders(Boolean(s.learning_reminders ?? true));
        setProjectNotifs(Boolean(s.project_notifications ?? true));
        setCommunityNotifs(Boolean(s.community_notifications ?? true));
        setMarketingEmails(Boolean(s.marketing_emails ?? false));
        setPostVis((s.post_visibility_default as typeof postVis) || 'community');
        if (s.theme === 'light' || s.theme === 'dark' || s.theme === 'system') {
          setTheme(s.theme);
        }
      }
      setSessions(json.sessions || []);
    };
    void load();
  }, [setTheme]);

  const savePreferences = async (nextTheme?: ThemeMode) => {
    setStatusMsg(null);
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_preferences',
        learning_mode: learningMode,
        daily_study_target_minutes: dailyTarget,
        preferred_language: preferredLanguage,
        reminder_time: reminderTime,
        theme: nextTheme ?? theme,
        email_notifications: emailNotifs,
        in_app_notifications: inAppNotifs,
        learning_reminders: learningReminders,
        project_notifications: projectNotifs,
        community_notifications: communityNotifs,
        marketing_emails: marketingEmails,
        post_visibility_default: postVis,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    setStatusMsg(
      res.ok && json.ok
        ? { tone: 'success', text: 'Preferences saved.' }
        : { tone: 'error', text: json.error || 'Could not save preferences.' }
    );
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'change_password',
        newPassword,
        confirmPassword,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setStatusMsg({ tone: 'error', text: json.error || 'Password update failed.' });
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setStatusMsg({ tone: 'success', text: 'Password updated successfully.' });
  };

  const handleEnrollMfa = async () => {
    if (!isSupabasePublicConfigured()) return;
    const supabase = createClient();
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
    if (error || !data) {
      setStatusMsg({ tone: 'error', text: error?.message || 'Could not start MFA enrollment.' });
      return;
    }
    setMfaFactorId(data.id);
    setMfaQr(data.totp.qr_code);
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaFactorId) return;
    const supabase = createClient();
    const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({
      factorId: mfaFactorId,
    });
    if (chErr || !challenge) {
      setStatusMsg({ tone: 'error', text: chErr?.message || 'Challenge failed.' });
      return;
    }
    const { error: vErr } = await supabase.auth.mfa.verify({
      factorId: mfaFactorId,
      challengeId: challenge.id,
      code: mfaCode,
    });
    if (vErr) {
      setStatusMsg({ tone: 'error', text: vErr.message });
      return;
    }
    setMfaQr(null);
    setMfaCode('');
    setStatusMsg({ tone: 'success', text: 'Two-factor authentication (TOTP) enabled.' });
  };

  const handleSignOutAll = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ allDevices: true }),
    });
    router.push('/auth/login');
    router.refresh();
  };

  const handleDataExport = async () => {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request_export' }),
    });
    const json = (await res.json()) as { ok?: boolean; exportPayload?: unknown };
    if (res.ok && json.exportPayload) {
      const blob = new Blob([JSON.stringify(json.exportPayload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lycanor-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg({ tone: 'success', text: 'Personal data export downloaded.' });
    }
  };

  const handleDeletion = async (action: 'deactivate_account' | 'request_deletion') => {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      router.push('/');
      router.refresh();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-dark">Settings Centre</h1>
        <p className="text-sm text-grey">
          Manage your account, security, privacy controls, notifications, learning preferences,
          and appearance.
        </p>
      </div>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      {/* 1. Account Overview */}
      <Card padding="lg" className="space-y-3">
        <h2 className="text-lg font-semibold text-dark">1. Account Details</h2>
        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-grey">Full name</p>
            <p className="font-medium text-dark">{profile?.full_name}</p>
          </div>
          <div>
            <p className="text-xs text-grey">Email</p>
            <p className="font-medium text-dark">{profile?.email}</p>
          </div>
          <div>
            <p className="text-xs text-grey">Country</p>
            <p className="font-medium text-dark">{profile?.country}</p>
          </div>
        </div>
        <Link href="/profile" className="inline-block text-xs font-semibold text-forest underline">
          Edit personal / company details in Profile
        </Link>
      </Card>

      {/* 2. Security & MFA */}
      <Card id="security" padding="lg" className="space-y-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-dark">
          <Lock className="h-5 w-5 text-forest" aria-hidden="true" />
          2. Security, Password &amp; MFA
        </h2>

        <form onSubmit={handleChangePassword} className="grid gap-3 sm:grid-cols-3 items-end">
          <div>
            <label htmlFor="sec-pw" className="block text-xs font-medium text-grey">
              New password (12+ chars)
            </label>
            <input
              id="sec-pw"
              type="password"
              required
              minLength={12}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="sec-pw2" className="block text-xs font-medium text-grey">
              Confirm password
            </label>
            <input
              id="sec-pw2"
              type="password"
              required
              minLength={12}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>
          <Button type="submit">Update Password</Button>
        </form>

        <div className="rounded-xl border border-border-subtle bg-cream p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-dark">Multi-Factor Authentication (TOTP)</p>
              <p className="text-xs text-grey">
                Protect your account with an authenticator app code.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleEnrollMfa}>
              Enable MFA
            </Button>
          </div>

          {mfaQr && (
            <form onSubmit={handleVerifyMfa} className="space-y-3 pt-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mfaQr} alt="Scan QR code in authenticator app" className="h-40 w-40" />
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="min-h-10 rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
                <Button type="submit" size="sm">
                  Verify MFA
                </Button>
              </div>
            </form>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-dark">
              Recent Login Activity ({sessions.length})
            </p>
            {sessions.slice(0, 2).map((s) => (
              <p key={s.id} className="text-xs text-grey">
                {s.device_label} · {new Date(s.last_active_at).toLocaleString('en-IN')}
              </p>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOutAll}>
            Sign out from all devices
          </Button>
        </div>
      </Card>

      {/* 3. Privacy & Data Principal Rights */}
      <Card id="privacy" padding="lg" className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-dark">
          <ShieldAlert className="h-5 w-5 text-dark" aria-hidden="true" />
          3. Privacy &amp; Data Protection
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-post-vis" className="block text-xs font-medium text-grey">
              Default post visibility
            </label>
            <select
              id="set-post-vis"
              value={postVis}
              onChange={(e) => setPostVis(e.target.value as typeof postVis)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            >
              <option value="community">Community members</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button variant="outline" size="sm" onClick={handleDataExport}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export My Personal Data (JSON)
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDeletion('deactivate_account')}
          >
            Deactivate Account
          </Button>
          <Button variant="danger" size="sm" onClick={() => handleDeletion('request_deletion')}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Request Permanent Deletion
          </Button>
        </div>
      </Card>

      {/* 4. Notifications & 5. Learning Preferences & 6. Appearance */}
      <Card padding="lg" className="space-y-5">
        <h2 className="text-lg font-semibold text-dark">
          4. Notifications, Learning Preferences &amp; Appearance
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 text-sm">
          {[
            { label: 'Email notifications', val: emailNotifs, set: setEmailNotifs },
            { label: 'In-app notifications', val: inAppNotifs, set: setInAppNotifs },
            { label: 'Learning reminders', val: learningReminders, set: setLearningReminders },
            { label: 'Project updates', val: projectNotifs, set: setProjectNotifs },
            { label: 'Community notifications', val: communityNotifs, set: setCommunityNotifs },
            { label: 'Product announcements & emails', val: marketingEmails, set: setMarketingEmails },
          ].map((item) => (
            <label key={item.label} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={item.val}
                onChange={(e) => item.set(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3 pt-2">
          <div>
            <label htmlFor="pref-mode" className="block text-xs font-medium text-grey">
              Learning mode
            </label>
            <select
              id="pref-mode"
              value={learningMode}
              onChange={(e) => setLearningMode(e.target.value as typeof learningMode)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            >
              <option value="guided">Guided</option>
              <option value="balanced">Balanced</option>
              <option value="accelerated">Accelerated</option>
            </select>
          </div>
          <div>
            <label htmlFor="pref-target" className="block text-xs font-medium text-grey">
              Daily study target (mins)
            </label>
            <input
              id="pref-target"
              type="number"
              min={15}
              max={360}
              value={dailyTarget}
              onChange={(e) => setDailyTarget(Number(e.target.value) || 60)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pref-theme" className="flex items-center gap-1 text-xs font-medium text-grey">
              <SunMoon className="h-3.5 w-3.5" aria-hidden="true" /> Appearance
            </label>
            <select
              id="pref-theme"
              value={theme}
              onChange={(e) => {
                const next = e.target.value as ThemeMode;
                setTheme(next);
                void savePreferences(next);
              }}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            >
              <option value="light">Light mode</option>
              <option value="dark">Dark mode</option>
              <option value="system">System default</option>
            </select>
          </div>
        </div>

        <Button onClick={() => savePreferences()}>Save All Preferences</Button>
      </Card>

      {/* 7. Legal */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold text-dark">5. Legal &amp; Policies</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Link href="/legal/terms" className="text-forest underline">
            Terms and Conditions
          </Link>
          <Link href="/legal/privacy" className="text-forest underline">
            Privacy Policy
          </Link>
          <Link href="/legal/cookies" className="text-forest underline">
            Cookie Policy
          </Link>
          <Link href="/legal/community-guidelines" className="text-forest underline">
            Community &amp; Acceptable Use Guidelines
          </Link>
        </div>
      </Card>
    </div>
  );
}
