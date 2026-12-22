'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  GitBranch,
  Globe,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import type { CompanyProfile, UserProfile, UserRole } from '@/lib/auth/session';

export function ProfileClient({
  role,
  profile,
  company,
  enrolments,
  finalProjects,
  posts,
  achievementsCount = 0,
  followersCount = 0,
  earnedBadges = [],
  certificates = [],
}: {
  role: UserRole;
  profile: UserProfile | null;
  company: CompanyProfile | null;
  enrolments: unknown[];
  finalProjects: unknown[];
  posts: unknown[];
  achievementsCount?: number;
  followersCount?: number;
  earnedBadges?: unknown[];
  certificates?: unknown[];
}) {
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  // Learner form state
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [username, setUsername] = useState(profile?.username || '');
  const [memberType, setMemberType] = useState(profile?.member_type || 'student');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [country, setCountry] = useState(profile?.country || 'India');
  const [headline, setHeadline] = useState(profile?.headline || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [education, setEducation] = useState(profile?.education || '');
  const [careerGoals, setCareerGoals] = useState(profile?.career_goals || '');
  const [targetRole, setTargetRole] = useState(profile?.target_role || '');
  const [githubUrl, setGithubUrl] = useState(profile?.github_url || '');
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolio_url || '');
  const [resumeUrl, setResumeUrl] = useState(profile?.resume_url || '');
  const [skillsText, setSkillsText] = useState((profile?.skills || []).join(', '));
  const [interestsText, setInterestsText] = useState((profile?.interests || []).join(', '));
  const [visibility, setVisibility] = useState<'public' | 'community' | 'private'>(
    profile?.profile_visibility || 'community'
  );
  const [experience, setExperience] = useState<
    { title: string; org: string; period: string; summary?: string }[]
  >(profile?.experience || []);
  const [certifications, setCertifications] = useState<
    { name: string; issuer: string; date?: string }[]
  >(profile?.certifications || []);

  // Company form state
  const [companyName, setCompanyName] = useState(company?.company_name || '');
  const [industry, setIndustry] = useState(company?.industry || '');
  const [contactPerson, setContactPerson] = useState(company?.contact_person || '');
  const [website, setWebsite] = useState(company?.website || '');
  const [companyCountry, setCompanyCountry] = useState(company?.country || 'India');
  const [companyDesc, setCompanyDesc] = useState(company?.description || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const payload =
        role === 'company'
          ? {
              company_name: companyName,
              industry,
              contact_person: contactPerson,
              website,
              country: companyCountry,
              description: companyDesc,
            }
          : {
              full_name: fullName,
              username: username.trim() || null,
              member_type: memberType,
              phone,
              country,
              headline,
              bio,
              education,
              career_goals: careerGoals,
              target_role: targetRole,
              github_url: githubUrl,
              portfolio_url: portfolioUrl,
              resume_url: resumeUrl,
              skills: skillsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
              interests: interestsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
              experience: experience.filter((x) => x.title.trim() && x.org.trim()),
              certifications: certifications.filter((c) => c.name.trim() && c.issuer.trim()),
              profile_visibility: visibility,
            };

      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not update profile.' });
      } else {
        setStatusMsg({ tone: 'success', text: 'Profile saved successfully.' });
      }
    } catch {
      setStatusMsg({ tone: 'error', text: 'Network error while saving profile.' });
    } finally {
      setSaving(false);
    }
  };

  const typedEnrolments = enrolments as {
    id: string;
    progress_percent: number;
    learning_paths: { title: string; slug: string } | null;
  }[];
  const typedProjects = finalProjects as {
    id: string;
    title: string;
    status: string;
    github_url: string | null;
  }[];
  const typedPosts = posts as {
    id: string;
    caption: string;
  }[];
  const typedBadges = earnedBadges as {
    id: string;
    badge_key: string;
    title: string;
    category: string;
    description: string;
    badge_color: string;
    awarded_at: string;
  }[];
  const typedCertificates = certificates as {
    id: string;
    certificate_code: string;
    title: string;
    issued_at: string;
    verification_status: string;
  }[];

  if (role === 'company') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl ly-gradient-hero p-6 text-white flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="yellow">
              {company?.is_verified ? 'Verified Organisation' : 'Verification Under Review'}
            </Badge>
            <h1 className="mt-2 text-2xl font-bold">{companyName || 'Company Profile'}</h1>
            <p className="text-xs text-white/80">
              {industry} · {companyCountry}
            </p>
          </div>
          <Link
            href="/services#enquiry"
            className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5]"
          >
            Submit Requirement
          </Link>
        </div>

        {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

        <Card padding="lg">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cp-name" className="block text-sm font-medium text-dark">
                  Company name
                </label>
                <input
                  id="cp-name"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cp-industry" className="block text-sm font-medium text-dark">
                  Industry
                </label>
                <input
                  id="cp-industry"
                  type="text"
                  required
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cp-contact" className="block text-sm font-medium text-dark">
                  Primary contact person
                </label>
                <input
                  id="cp-contact"
                  type="text"
                  required
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cp-website" className="block text-sm font-medium text-dark">
                  Website
                </label>
                <input
                  id="cp-website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cp-country" className="block text-sm font-medium text-dark">
                  Country
                </label>
                <input
                  id="cp-country"
                  type="text"
                  required
                  value={companyCountry}
                  onChange={(e) => setCompanyCountry(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="cp-desc" className="block text-sm font-medium text-dark">
                Organisation overview
              </label>
              <textarea
                id="cp-desc"
                rows={4}
                value={companyDesc}
                onChange={(e) => setCompanyDesc(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-sm"
              />
            </div>
            <Button type="submit" loading={saving}>
              Save Company Profile
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cover Banner + Profile Header */}
      <Card padding="none" className="overflow-hidden">
        <div className="h-32 ly-gradient-hero relative">
          <div className="absolute right-4 top-4 flex gap-2">
            {username && (
              <Link
                href={`/profile/${username}`}
                className="inline-flex min-h-9 items-center gap-1 rounded-xl bg-white/15 px-3 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/25"
              >
                Public View
              </Link>
            )}
            <button
              type="button"
              onClick={() => setPreviewMode((v) => !v)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {previewMode ? 'Edit Profile' : 'Preview'}
            </button>
          </div>
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-surface ly-gradient-ai text-2xl font-extrabold text-white shadow-md">
                {(fullName || 'L').slice(0, 2).toUpperCase()}
              </div>
              <div className="pt-10 sm:pt-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-dark">{fullName}</h1>
                  <Badge tone="aqua">{memberType.replace('_', ' ')}</Badge>
                  {username && <span className="text-xs text-grey">@{username}</span>}
                </div>
                <p className="text-sm text-grey">{headline || 'LYCANOR Community Member'}</p>
              </div>
            </div>

            <div className="flex gap-5 text-center text-xs">
              <div>
                <p className="text-base font-bold text-dark">{typedPosts.length}</p>
                <p className="text-grey">Posts</p>
              </div>
              <div>
                <p className="text-base font-bold text-dark">{typedProjects.length}</p>
                <p className="text-grey">Projects</p>
              </div>
              <div>
                <p className="text-base font-bold text-dark">{achievementsCount}</p>
                <p className="text-grey">Achievements</p>
              </div>
              <div>
                <p className="text-base font-bold text-dark">{followersCount}</p>
                <p className="text-grey">Connections</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      {previewMode ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 space-y-5">
            {bio && (
              <div>
                <h2 className="text-sm font-bold text-dark">Biography</h2>
                <p className="mt-1 text-sm text-dark whitespace-pre-line">{bio}</p>
              </div>
            )}
            {experience.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-dark">Experience</h2>
                <ul className="mt-2 space-y-2 text-xs">
                  {experience.map((ex, i) => (
                    <li key={i} className="rounded-xl bg-cream p-3">
                      <p className="font-bold text-dark">
                        {ex.title} · {ex.org}
                      </p>
                      <p className="text-grey">{ex.period}</p>
                      {ex.summary && <p className="mt-1 text-dark">{ex.summary}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {certifications.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-dark">Certifications</h2>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {certifications.map((c, i) => (
                    <li key={i} className="rounded-xl bg-cream p-2.5">
                      <strong>{c.name}</strong> — {c.issuer} {c.date ? `(${c.date})` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          <Card className="space-y-4">
            <div>
              <h2 className="text-sm font-bold text-dark">Verified Practical Skills</h2>
              {(profile?.verified_skills || []).length === 0 ? (
                <p className="mt-1 text-xs text-grey">Submit final projects for human review.</p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile?.verified_skills.map((s) => (
                    <Badge key={s} tone="success">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {s}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-border-subtle px-3 py-1.5 text-xs font-medium"
                >
                  <GitBranch className="h-3.5 w-3.5" aria-hidden="true" /> GitHub
                </a>
              )}
              {portfolioUrl && (
                <a
                  href={portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-border-subtle px-3 py-1.5 text-xs font-medium"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" /> Portfolio
                </a>
              )}
              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-border-subtle px-3 py-1.5 text-xs font-medium"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" /> Resume
                </a>
              )}
            </div>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card padding="lg" className="lg:col-span-2">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="p-name" className="block text-xs font-semibold text-dark">
                    Full name
                  </label>
                  <input
                    id="p-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-user" className="block text-xs font-semibold text-dark">
                    Username (for public profile URL)
                  </label>
                  <input
                    id="p-user"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. aarav_dev"
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-mtype" className="block text-xs font-semibold text-dark">
                    Community Role / Member Type
                  </label>
                  <select
                    id="p-mtype"
                    value={memberType}
                    onChange={(e) => setMemberType(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  >
                    <option value="student">Student</option>
                    <option value="job_seeker">Job Seeker</option>
                    <option value="freelancer">Freelancer</option>
                    <option value="professional">Working Professional</option>
                    <option value="alumni">Alumni</option>
                    <option value="staff">Staff</option>
                    <option value="guest">Guest Contributor</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="p-country" className="block text-xs font-semibold text-dark">
                    Country
                  </label>
                  <input
                    id="p-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-headline" className="block text-xs font-semibold text-dark">
                    Professional Headline
                  </label>
                  <input
                    id="p-headline"
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-target" className="block text-xs font-semibold text-dark">
                    Target Role
                  </label>
                  <input
                    id="p-target"
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Full-Stack Engineer"
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="p-bio" className="block text-xs font-semibold text-dark">
                  Biography
                </label>
                <textarea
                  id="p-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="p-edu" className="block text-xs font-semibold text-dark">
                    Education
                  </label>
                  <input
                    id="p-edu"
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-vis" className="block text-xs font-semibold text-dark">
                    Privacy Setting
                  </label>
                  <select
                    id="p-vis"
                    value={visibility}
                    onChange={(e) =>
                      setVisibility(e.target.value as 'public' | 'community' | 'private')
                    }
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  >
                    <option value="community">Community members only</option>
                    <option value="public">Public community showcase</option>
                    <option value="private">Private (only you &amp; admins)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="p-skills" className="block text-xs font-semibold text-dark">
                    Skills (comma-separated)
                  </label>
                  <input
                    id="p-skills"
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-interests" className="block text-xs font-semibold text-dark">
                    Interests (comma-separated)
                  </label>
                  <input
                    id="p-interests"
                    type="text"
                    value={interestsText}
                    onChange={(e) => setInterestsText(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-github" className="block text-xs font-semibold text-dark">
                    GitHub URL
                  </label>
                  <input
                    id="p-github"
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-portfolio" className="block text-xs font-semibold text-dark">
                    Portfolio URL
                  </label>
                  <input
                    id="p-portfolio"
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-resume" className="block text-xs font-semibold text-dark">
                    Resume Link (optional)
                  </label>
                  <input
                    id="p-resume"
                    type="url"
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-phone" className="block text-xs font-semibold text-dark">
                    Phone (private)
                  </label>
                  <input
                    id="p-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="p-goals" className="block text-xs font-semibold text-dark">
                  Career Goals
                </label>
                <input
                  id="p-goals"
                  type="text"
                  value={careerGoals}
                  onChange={(e) => setCareerGoals(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
              </div>

              {/* Experience Builder */}
              <div className="space-y-2 rounded-xl border border-border-subtle bg-cream p-3.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-dark">
                    <Briefcase className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                    Experience
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setExperience((prev) => [
                        ...prev,
                        { title: '', org: '', period: '', summary: '' },
                      ])
                    }
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add
                  </Button>
                </div>
                {experience.map((ex, idx) => (
                  <div key={idx} className="grid gap-2 sm:grid-cols-3 items-center">
                    <input
                      type="text"
                      placeholder="Role title"
                      value={ex.title}
                      onChange={(e) =>
                        setExperience((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                        )
                      }
                      className="min-h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Organisation"
                      value={ex.org}
                      onChange={(e) =>
                        setExperience((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, org: e.target.value } : item))
                        )
                      }
                      className="min-h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Period (e.g. 2025)"
                        value={ex.period}
                        onChange={(e) =>
                          setExperience((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, period: e.target.value } : item
                            )
                          )
                        }
                        className="min-h-9 flex-1 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        aria-label="Remove experience"
                        onClick={() =>
                          setExperience((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-grey hover:text-dark cursor-pointer px-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Certifications Builder */}
              <div className="space-y-2 rounded-xl border border-border-subtle bg-cream p-3.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-dark">
                    <Award className="h-3.5 w-3.5 text-dark" aria-hidden="true" />
                    Certifications
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setCertifications((prev) => [...prev, { name: '', issuer: '', date: '' }])
                    }
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add
                  </Button>
                </div>
                {certifications.map((cert, idx) => (
                  <div key={idx} className="grid gap-2 sm:grid-cols-3 items-center">
                    <input
                      type="text"
                      placeholder="Certification name"
                      value={cert.name}
                      onChange={(e) =>
                        setCertifications((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                        )
                      }
                      className="min-h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Issuer"
                      value={cert.issuer}
                      onChange={(e) =>
                        setCertifications((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, issuer: e.target.value } : item))
                        )
                      }
                      className="min-h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Year"
                        value={cert.date || ''}
                        onChange={(e) =>
                          setCertifications((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, date: e.target.value } : item
                            )
                          )
                        }
                        className="min-h-9 flex-1 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        aria-label="Remove certification"
                        onClick={() =>
                          setCertifications((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-grey hover:text-dark cursor-pointer px-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <Button type="submit" loading={saving}>
                Save Profile
              </Button>
            </form>
          </Card>

          <div className="space-y-5">
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-dark">
                  <Award className="h-4 w-4 text-dark" aria-hidden="true" />
                  Earned Badges &amp; Certificates
                </h2>
                <Link href="/achievements" className="text-xs font-semibold text-forest underline">
                  Manage
                </Link>
              </div>
              {typedBadges.length === 0 ? (
                <p className="text-xs text-grey">
                  No automatic badges unlocked yet. Complete roadmap topics or submit projects!
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {typedBadges.map((b) => (
                    <span
                      key={b.id}
                      title={`${b.description} (Earned ${new Date(b.awarded_at).toLocaleDateString('en-IN')})`}
                      className="inline-flex items-center gap-1 rounded-full bg-[#09090B] px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-white dark:text-[#09090B]"
                    >
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {b.title}
                    </span>
                  ))}
                </div>
              )}

              {typedCertificates.length > 0 && (
                <div className="space-y-2 border-t border-border-subtle pt-3 text-xs">
                  <p className="font-semibold uppercase text-grey">
                    Verified Certificates ({typedCertificates.length})
                  </p>
                  {typedCertificates.map((c) => (
                    <div key={c.id} className="rounded-lg bg-cream p-2.5 space-y-1">
                      <p className="font-semibold text-dark">{c.title}</p>
                      <div className="flex items-center justify-between text-[11px]">
                        <code className="font-mono text-forest">{c.certificate_code}</code>
                        <div className="flex gap-2">
                          <Link href={`/verify/${c.certificate_code}`} className="underline text-grey">
                            Verify <ExternalLink className="inline h-3 w-3" aria-hidden="true" />
                          </Link>
                          <a
                            href={`/api/certificates/${c.certificate_code}/pdf`}
                            className="font-semibold text-forest underline"
                          >
                            <Download className="inline h-3 w-3 mr-0.5" aria-hidden="true" />
                            PDF
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-dark">
                <Award className="h-4 w-4 text-dark" aria-hidden="true" />
                Activity &amp; Proof
              </h2>
              <div className="space-y-2 text-xs">
                <p className="font-semibold uppercase text-grey">Roadmaps ({typedEnrolments.length})</p>
                {typedEnrolments.map((e) => (
                  <div key={e.id} className="flex justify-between rounded-lg bg-cream p-2">
                    <span className="truncate">{e.learning_paths?.title || 'Roadmap'}</span>
                    <strong className="text-forest">{e.progress_percent}%</strong>
                  </div>
                ))}
                <p className="pt-2 font-semibold uppercase text-grey">
                  Capstone Projects ({typedProjects.length})
                </p>
                {typedProjects.map((fp) => (
                  <div key={fp.id} className="rounded-lg bg-cream p-2">
                    <strong className="text-dark">{fp.title}</strong> ({fp.status})
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-sage/60 p-3 text-xs text-dark">
                <Lock className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                <span>Private phone, DOB, and email stay hidden from other members &amp; companies.</span>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
