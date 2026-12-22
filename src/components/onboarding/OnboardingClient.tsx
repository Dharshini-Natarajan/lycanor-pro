'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LEARNING_CATEGORIES } from '@/data/learning-catalog';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import type { CompanyProfile, UserRole } from '@/lib/auth/session';

export function OnboardingClient({
  role,
  initialName,
  initialCompany,
}: {
  role: UserRole;
  initialName: string;
  initialCompany: CompanyProfile | null;
}) {
  const router = useRouter();
  const [headline, setHeadline] = useState('');
  const [education, setEducation] = useState('');
  const [careerGoals, setCareerGoals] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Web development']);
  const [learningMode, setLearningMode] = useState<'guided' | 'balanced' | 'accelerated'>('balanced');
  const [dailyTargetMinutes, setDailyTargetMinutes] = useState(60);
  const [preferredLanguage, setPreferredLanguage] = useState('English');

  const [companyDesc, setCompanyDesc] = useState(initialCompany?.description || '');
  const [companyWebsite, setCompanyWebsite] = useState(initialCompany?.website || '');
  const [companyIndustry, setCompanyIndustry] = useState(initialCompany?.industry || '');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleInterest = (cat: string) => {
    setSelectedInterests((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat].slice(0, 8)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload =
        role === 'company'
          ? {
              description: companyDesc,
              website: companyWebsite,
              industry: companyIndustry,
            }
          : {
              headline,
              education,
              careerGoals,
              interests: selectedInterests,
              learningMode,
              dailyTargetMinutes,
              preferredLanguage,
            };

      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not save onboarding details.');
        return;
      }
      router.push('/home');
      router.refresh();
    } catch {
      setError('Network error while saving onboarding.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card padding="lg">
      <h1 className="text-2xl font-bold text-dark">
        Welcome to LYCANOR{initialName ? `, ${initialName}` : ''}
      </h1>
      <p className="mt-1 text-sm text-grey">
        {role === 'company'
          ? 'Complete your company profile so LYCANOR can verify your organisation and manage your project enquiries.'
          : 'Tell us your interests and preferred study pace so LYCANOR can personalise your roadmaps.'}
      </p>

      {error && (
        <Alert tone="error" className="mt-4">
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {role === 'company' ? (
          <>
            <div>
              <label htmlFor="co-industry" className="block text-sm font-medium text-dark">
                Industry
              </label>
              <input
                id="co-industry"
                type="text"
                value={companyIndustry}
                onChange={(e) => setCompanyIndustry(e.target.value)}
                className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
              />
            </div>
            <div>
              <label htmlFor="co-website" className="block text-sm font-medium text-dark">
                Website URL
              </label>
              <input
                id="co-website"
                type="url"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
                placeholder="https://company.com"
                className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
              />
            </div>
            <div>
              <label htmlFor="co-desc" className="block text-sm font-medium text-dark">
                About your organisation
              </label>
              <textarea
                id="co-desc"
                rows={4}
                value={companyDesc}
                onChange={(e) => setCompanyDesc(e.target.value)}
                placeholder="Briefly describe your business and the technology services you are looking for."
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-base text-dark"
              />
            </div>
          </>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="headline" className="block text-sm font-medium text-dark">
                  Headline / Current focus
                </label>
                <input
                  id="headline"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g., Computer Science Student · Web & AI"
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                />
              </div>
              <div>
                <label htmlFor="education" className="block text-sm font-medium text-dark">
                  Education / Background
                </label>
                <input
                  id="education"
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g., B.Tech CSE / Self-taught"
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                />
              </div>
            </div>

            <div>
              <label htmlFor="career-goals" className="block text-sm font-medium text-dark">
                Career &amp; skill goals
              </label>
              <textarea
                id="career-goals"
                rows={3}
                value={careerGoals}
                onChange={(e) => setCareerGoals(e.target.value)}
                placeholder="What skills do you want to master and demonstrate?"
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-base text-dark"
              />
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-dark">
                Select learning interests (up to 8)
              </legend>
              <div className="flex flex-wrap gap-2">
                {LEARNING_CATEGORIES.map((cat) => {
                  const active = selectedInterests.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleInterest(cat)}
                      aria-pressed={active}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                        active
                          ? 'border-forest bg-forest text-white'
                          : 'border-border-subtle bg-surface text-dark hover:bg-sage/60'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-dark">
                Preferred learning pace (adaptable anytime)
              </legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    id: 'guided' as const,
                    title: 'Guided (Gentle / Slow-paced)',
                    mins: 45,
                    desc: '45 mins/day · Smaller daily targets, extra revision & step-by-step practice.',
                  },
                  {
                    id: 'balanced' as const,
                    title: 'Balanced (Moderate-paced)',
                    mins: 90,
                    desc: '1.5 hrs/day · Steady mix of theory, practical exercises, and regular tasks.',
                  },
                  {
                    id: 'accelerated' as const,
                    title: 'Accelerated (Fast-track)',
                    mins: 150,
                    desc: '2.5 hrs/day · Higher daily targets and faster progression on mastery.',
                  },
                ].map((mode) => (
                  <label
                    key={mode.id}
                    className={`rounded-xl border p-3.5 text-sm cursor-pointer ${
                      learningMode === mode.id
                        ? 'border-forest bg-sage/60'
                        : 'border-border-subtle bg-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name="learningMode"
                      value={mode.id}
                      checked={learningMode === mode.id}
                      onChange={() => {
                        setLearningMode(mode.id);
                        setDailyTargetMinutes(mode.mins);
                      }}
                      className="mr-2 accent-forest"
                    />
                    <strong>{mode.title}</strong>
                    <span className="mt-1 block text-xs text-grey">{mode.desc}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="daily-target" className="block text-sm font-medium text-dark">
                  Daily study target (minutes)
                </label>
                <input
                  id="daily-target"
                  type="number"
                  min={15}
                  max={360}
                  step={15}
                  value={dailyTargetMinutes}
                  onChange={(e) => setDailyTargetMinutes(Number(e.target.value) || 60)}
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                />
              </div>
              <div>
                <label htmlFor="pref-lang" className="block text-sm font-medium text-dark">
                  Preferred learning language
                </label>
                <select
                  id="pref-lang"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-base text-dark"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Malayalam">Malayalam</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Marathi">Marathi</option>
                </select>
              </div>
            </div>
          </>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="submit" size="lg" loading={saving}>
            Save &amp; Continue to Home
          </Button>
        </div>
      </form>
    </Card>
  );
}
