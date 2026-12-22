'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, Eye, EyeOff, GraduationCap, ShieldCheck } from 'lucide-react';
import { LycanorLogo } from '@/components/brand/LycanorLogo';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { checkAgeEligibility, evaluatePasswordStrength } from '@/lib/security/validation';

export default function SignupPage() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<'learner' | 'company'>('learner');

  // Individual fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [guardianConsentGiven, setGuardianConsentGiven] = useState(false);
  const [guardianEmail, setGuardianEmail] = useState('');

  // Company fields
  const [companyName, setCompanyName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [industry, setIndustry] = useState('Technology & Software');
  const [contactPerson, setContactPerson] = useState('');
  const [website, setWebsite] = useState('');

  // Shared fields
  const [country, setCountry] = useState('India');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successEmail, setSuccessEmail] = useState<string | null>(null);

  const passwordStrength = useMemo(() => evaluatePasswordStrength(password), [password]);
  const ageStatus = useMemo(
    () => (dateOfBirth ? checkAgeEligibility(dateOfBirth) : null),
    [dateOfBirth]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Password and confirmation password do not match.');
      return;
    }
    if (!passwordStrength.valid) {
      setError(
        'Please use a password of at least 12 characters with at least 3 of: uppercase, lowercase, numbers, symbols.'
      );
      return;
    }
    if (!acceptTerms || !acceptPrivacy) {
      setError('Please accept the Terms and Conditions and Privacy Policy to continue.');
      return;
    }

    if (accountType === 'learner') {
      const check = checkAgeEligibility(dateOfBirth);
      if (!check.eligible) {
        setError(check.error || 'Please verify your date of birth.');
        return;
      }
      if (check.requiresGuardianConsent && !guardianConsentGiven) {
        setError('Learners aged 16–17 require guardian consent confirmation.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload =
        accountType === 'learner'
          ? {
              accountType: 'learner',
              fullName,
              email,
              password,
              confirmPassword,
              dateOfBirth,
              country,
              guardianConsentGiven,
              guardianEmail,
              acceptTerms: true,
              acceptPrivacy: true,
            }
          : {
              accountType: 'company',
              companyName,
              businessEmail,
              password,
              confirmPassword,
              industry,
              contactPerson,
              website,
              country,
              acceptTerms: true,
              acceptPrivacy: true,
            };

      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        requiresEmailVerification?: boolean;
        email?: string;
      };

      if (!res.ok || !json.ok) {
        setError(json.error || 'Registration failed.');
        return;
      }

      if (json.requiresEmailVerification) {
        setSuccessEmail(json.email || (accountType === 'learner' ? email : businessEmail));
      } else {
        router.push('/onboarding');
        router.refresh();
      }
    } catch {
      setError('Network error during registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--ly-bg)] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/">
            <LycanorLogo />
          </Link>
          <Link href="/auth/login" className="text-sm font-medium text-forest hover:underline">
            Already have an account? Sign in
          </Link>
        </div>

        <Card padding="lg">
          <h1 className="text-2xl font-bold text-dark">Create your LYCANOR account</h1>
          <p className="mt-1 text-sm text-grey">
            One unified ecosystem for learners, project partners, and companies.
          </p>

          {successEmail ? (
            <div className="mt-6 space-y-4">
              <Alert tone="success" title="Verify your email to activate your account">
                We sent a verification link to <strong>{successEmail}</strong>. Open the link in
                your inbox to complete activation and access LYCANOR.
              </Alert>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/auth/verify?email=${encodeURIComponent(successEmail)}`}
                  className="inline-flex min-h-11 items-center rounded-xl bg-forest px-5 text-sm font-medium text-white"
                >
                  Open verification status
                </Link>
                <Link
                  href="/auth/login"
                  className="inline-flex min-h-11 items-center rounded-xl border border-border-subtle px-5 text-sm font-medium text-dark"
                >
                  Go to Sign in
                </Link>
              </div>
            </div>
          ) : (
            <>
              <fieldset className="mt-6">
                <legend className="mb-2 text-sm font-semibold text-dark">
                  Choose account type
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setAccountType('learner')}
                    aria-pressed={accountType === 'learner'}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition cursor-pointer ${
                      accountType === 'learner'
                        ? 'border-forest bg-sage/60 ring-2 ring-forest/20'
                        : 'border-border-subtle bg-surface hover:bg-sage/30'
                    }`}
                  >
                    <GraduationCap className="mt-0.5 h-5 w-5 text-forest" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-semibold text-dark">
                        Individual Account
                      </span>
                      <span className="mt-0.5 block text-xs text-grey">
                        Learn skills free, use Study Studio, and qualify for managed projects.
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAccountType('company')}
                    aria-pressed={accountType === 'company'}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition cursor-pointer ${
                      accountType === 'company'
                        ? 'border-forest bg-sage/60 ring-2 ring-forest/20'
                        : 'border-border-subtle bg-surface hover:bg-sage/30'
                    }`}
                  >
                    <Building2 className="mt-0.5 h-5 w-5 text-forest" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-semibold text-dark">
                        Company Account
                      </span>
                      <span className="mt-0.5 block text-xs text-grey">
                        Submit project requirements and track managed delivery with LYCANOR.
                      </span>
                    </span>
                  </button>
                </div>
              </fieldset>

              {error && (
                <Alert tone="error" className="mt-5">
                  {error}
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                {accountType === 'learner' ? (
                  <>
                    <div>
                      <label htmlFor="full-name" className="block text-sm font-medium text-dark">
                        Full name <span aria-hidden="true" className="text-dark">*</span>
                      </label>
                      <input
                        id="full-name"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-dark">
                          Email <span aria-hidden="true" className="text-dark">*</span>
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          autoComplete="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                        />
                      </div>

                      <div>
                        <label htmlFor="dob" className="block text-sm font-medium text-dark">
                          Date of birth <span aria-hidden="true" className="text-dark">*</span>
                        </label>
                        <input
                          id="dob"
                          name="dateOfBirth"
                          type="date"
                          required
                          value={dateOfBirth}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          aria-describedby="dob-hint"
                          className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                        />
                        <p id="dob-hint" className="mt-1 text-xs text-grey">
                          Minimum age: 16 years.
                        </p>
                      </div>
                    </div>

                    {ageStatus?.requiresGuardianConsent && (
                      <div className="rounded-xl border border-border-subtle bg-sage/50 p-4 space-y-3">
                        <p className="text-xs font-semibold text-dark">
                          Age 16–17 Safeguards: Guardian Consent Required
                        </p>
                        <div>
                          <label
                            htmlFor="guardian-email"
                            className="block text-xs font-medium text-dark"
                          >
                            Parent / Guardian Email (optional record)
                          </label>
                          <input
                            id="guardian-email"
                            type="email"
                            value={guardianEmail}
                            onChange={(e) => setGuardianEmail(e.target.value)}
                            className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm text-dark"
                          />
                        </div>
                        <label className="flex items-start gap-2.5 text-xs text-dark cursor-pointer">
                          <input
                            type="checkbox"
                            checked={guardianConsentGiven}
                            onChange={(e) => setGuardianConsentGiven(e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-forest"
                          />
                          <span>
                            I confirm that my parent or legal guardian consents to my educational
                            participation on LYCANOR under minor-user safeguards.
                          </span>
                        </label>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="company-name"
                          className="block text-sm font-medium text-dark"
                        >
                          Company name <span aria-hidden="true" className="text-dark">*</span>
                        </label>
                        <input
                          id="company-name"
                          name="companyName"
                          type="text"
                          required
                          autoComplete="organization"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="business-email"
                          className="block text-sm font-medium text-dark"
                        >
                          Business email{' '}
                          <span aria-hidden="true" className="text-dark">*</span>
                        </label>
                        <input
                          id="business-email"
                          name="businessEmail"
                          type="email"
                          required
                          autoComplete="email"
                          value={businessEmail}
                          onChange={(e) => setBusinessEmail(e.target.value)}
                          className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-person"
                          className="block text-sm font-medium text-dark"
                        >
                          Contact person{' '}
                          <span aria-hidden="true" className="text-dark">*</span>
                        </label>
                        <input
                          id="contact-person"
                          name="contactPerson"
                          type="text"
                          required
                          autoComplete="name"
                          value={contactPerson}
                          onChange={(e) => setContactPerson(e.target.value)}
                          className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                        />
                      </div>

                      <div>
                        <label htmlFor="industry" className="block text-sm font-medium text-dark">
                          Industry <span aria-hidden="true" className="text-dark">*</span>
                        </label>
                        <input
                          id="industry"
                          name="industry"
                          type="text"
                          required
                          value={industry}
                          onChange={(e) => setIndustry(e.target.value)}
                          className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="website" className="block text-sm font-medium text-dark">
                        Company website (optional)
                      </label>
                      <input
                        id="website"
                        name="website"
                        type="url"
                        placeholder="https://example.com"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="country" className="block text-sm font-medium text-dark">
                    Country <span aria-hidden="true" className="text-dark">*</span>
                  </label>
                  <input
                    id="country"
                    name="country"
                    type="text"
                    required
                    autoComplete="country-name"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="password" className="block text-sm font-medium text-dark">
                        Password <span aria-hidden="true" className="text-dark">*</span>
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
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={12}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      aria-describedby="pw-strength-desc"
                      className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="block text-sm font-medium text-dark"
                    >
                      Confirm password{' '}
                      <span aria-hidden="true" className="text-dark">*</span>
                    </label>
                    <input
                      id="confirm-password"
                      name="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={12}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                    />
                  </div>
                </div>

                {/* Password strength meter */}
                <div
                  id="pw-strength-desc"
                  className="rounded-xl border border-border-subtle bg-sage/40 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-dark">
                      <ShieldCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                      Password strength: <strong>{passwordStrength.label}</strong>
                    </span>
                    <span className="text-grey">Minimum 12 characters</span>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {[0, 1, 2, 3].map((step) => (
                      <div
                        key={step}
                        className={`h-1.5 rounded-full ${
                          passwordStrength.score > step ? 'bg-olive' : 'bg-border-subtle'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-grey">
                    Include 12+ characters and at least 3 of: uppercase, lowercase, digits, symbols.
                  </p>
                </div>

                <div className="space-y-2.5 text-sm">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-forest"
                    />
                    <span>
                      I agree to the{' '}
                      <Link href="/legal/terms" className="font-medium text-forest underline">
                        Terms and Conditions
                      </Link>{' '}
                      and{' '}
                      <Link
                        href="/legal/community-guidelines"
                        className="font-medium text-forest underline"
                      >
                        Community Guidelines
                      </Link>
                      .
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptPrivacy}
                      onChange={(e) => setAcceptPrivacy(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-forest"
                    />
                    <span>
                      I acknowledge the{' '}
                      <Link href="/legal/privacy" className="font-medium text-forest underline">
                        Privacy Policy
                      </Link>{' '}
                      and consent to personal data processing in accordance with applicable data
                      protection laws.
                    </span>
                  </label>
                </div>

                <Button type="submit" size="lg" loading={submitting} className="w-full">
                  Create {accountType === 'learner' ? 'Individual' : 'Company'} Account
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
