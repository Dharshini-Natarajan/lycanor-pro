'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  FileBadge2,
  Lock,
  Plus,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';

interface AchievementRow {
  id: string;
  title: string;
  category: string;
  issuer: string | null;
  achieved_date: string;
  description: string;
  proof_url: string | null;
  is_published_to_feed: boolean;
}

interface EarnedBadgeRow {
  id: string;
  badge_key: string;
  title: string;
  category: 'learning' | 'project' | 'platform';
  description: string;
  requirement_label: string;
  badge_color: string;
  awarded_at: string;
}

interface LockedBadgeItem {
  key: string;
  title: string;
  category: 'learning' | 'project' | 'platform';
  description: string;
  requirementLabel: string;
  color: string;
}

interface CertificateRow {
  id: string;
  certificate_code: string;
  recipient_name: string;
  title: string;
  achievement_type: string;
  description: string;
  issued_at: string;
  issued_by_name: string;
  verification_status: string;
}

interface RecognitionMetrics {
  completedTopics: number;
  streakCount: number;
  completedRoadmaps: number;
  submittedProjects: number;
  demonstratedSkills: number;
  studyHours: number;
  communityPosts: number;
}

export function AchievementsClient() {
  const [items, setItems] = useState<AchievementRow[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<EarnedBadgeRow[]>([]);
  const [lockedBadges, setLockedBadges] = useState<LockedBadgeItem[]>([]);
  const [certificates, setCertificates] = useState<CertificateRow[]>([]);
  const [metrics, setMetrics] = useState<RecognitionMetrics | null>(null);
  const [migrationRequired, setMigrationRequired] = useState(false);

  const [selected, setSelected] = useState<AchievementRow | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('project');
  const [issuer, setIssuer] = useState('');
  const [achievedDate, setAchievedDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [publishToFeed, setPublishToFeed] = useState(true);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/achievements');
      if (res.ok) {
        const json = (await res.json()) as {
          achievements?: AchievementRow[];
          earnedBadges?: EarnedBadgeRow[];
          lockedBadges?: LockedBadgeItem[];
          certificates?: CertificateRow[];
          metrics?: RecognitionMetrics;
          newlyUnlocked?: string[];
          migrationRequired?: boolean;
        };
        setItems(json.achievements || []);
        setEarnedBadges(json.earnedBadges || []);
        setLockedBadges(json.lockedBadges || []);
        setCertificates(json.certificates || []);
        setMetrics(json.metrics || null);
        setMigrationRequired(Boolean(json.migrationRequired));

        if (json.newlyUnlocked && json.newlyUnlocked.length > 0) {
          setStatusMsg({
            tone: 'success',
            text: `New milestone recognition awarded: ${json.newlyUnlocked.join(', ')}!`,
          });
        }
      }
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void refresh();
    });
    return () => {
      active = false;
    };
  }, [refresh]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/achievements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          issuer,
          achievedDate,
          description,
          proofUrl,
          publishToFeed,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not save achievement.' });
        return;
      }
      setTitle('');
      setIssuer('');
      setDescription('');
      setProofUrl('');
      setCreateOpen(false);
      setStatusMsg({
        tone: 'success',
        text: publishToFeed
          ? 'Achievement added to your profile and published to the community feed!'
          : 'Achievement saved to your profile.',
      });
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/achievements?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSelected(null);
      await refresh();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="yellow">Recognition, Verified Badges &amp; PDF Certificates</Badge>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-dark">
            <Award className="h-6 w-6 text-dark" aria-hidden="true" />
            Achievements, Badges &amp; Certificates
          </h1>
          <p className="text-sm text-grey">
            Earn automatic milestone badges from real roadmap progress and projects, and download
            verifiable LYCANOR certificates upon completing programs or approved capstones.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" loading={syncing} onClick={() => void refresh()}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Sync Milestones
          </Button>
          <Button variant="gradient" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Log Milestone
          </Button>
        </div>
      </div>

      {migrationRequired && (
        <Alert tone="warning" title="Database Migration Needed for Automatic Badges & Certificates">
          Run <code>supabase/migrations/0005_core_features_upgrade.sql</code> in Supabase SQL Editor
          to enable automatic badge awarding and PDF certificate records.
        </Alert>
      )}

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      {/* Milestone Telemetry Summary */}
      {metrics && (
        <div className="grid gap-3 sm:grid-cols-4">
          <Card padding="sm">
            <p className="text-[11px] text-grey">Topics Completed</p>
            <p className="text-xl font-bold text-dark">{metrics.completedTopics}</p>
          </Card>
          <Card padding="sm">
            <p className="text-[11px] text-grey">Roadmaps Finished (100%)</p>
            <p className="text-xl font-bold text-forest">{metrics.completedRoadmaps}</p>
          </Card>
          <Card padding="sm">
            <p className="text-[11px] text-grey">Projects Submitted</p>
            <p className="text-xl font-bold text-dark">{metrics.submittedProjects}</p>
          </Card>
          <Card padding="sm">
            <p className="text-[11px] text-grey">Badges &amp; Certificates</p>
            <p className="text-xl font-bold text-dark">
              {earnedBadges.length} / {earnedBadges.length + lockedBadges.length} ·{' '}
              {certificates.length} cert
            </p>
          </Card>
        </div>
      )}

      {/* VERIFIED CERTIFICATES & PDF DOWNLOADS */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
              <FileBadge2 className="h-5 w-5 text-forest" aria-hidden="true" />
              Verified LYCANOR Certificates ({certificates.length})
            </h2>
            <p className="text-xs text-grey">
              Certificates are issued strictly for completed roadmaps (100%), admin-approved
              capstone projects, or verified project competency milestones—never for signing up.
            </p>
          </div>
          <Link
            href="/verify"
            className="inline-flex items-center gap-1 rounded-xl border border-border-subtle px-3 py-1.5 text-xs font-semibold text-forest hover:bg-sage/60"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verify Any Certificate ID
          </Link>
        </div>

        {certificates.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-subtle bg-cream p-6 text-center space-y-2">
            <FileBadge2 className="mx-auto h-8 w-8 text-grey" aria-hidden="true" />
            <p className="text-sm font-semibold text-dark">No certificates issued yet</p>
            <p className="mx-auto max-w-md text-xs text-grey">
              Complete 100% of a learning roadmap, get a capstone project approved by LYCANOR
              reviewers, or achieve 70%+ across 3+ demonstrated project skills to unlock your
              downloadable PDF certificate.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="rounded-2xl border-2 border-forest/25 bg-cream p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone={cert.verification_status === 'valid' ? 'success' : 'terracotta'}>
                    {cert.verification_status === 'valid' ? 'Verified Valid' : 'Revoked'}
                  </Badge>
                  <code className="rounded-lg bg-surface px-2.5 py-1 text-xs font-mono font-bold text-forest border border-border-subtle">
                    {cert.certificate_code}
                  </code>
                </div>
                <div>
                  <h3 className="text-base font-bold text-dark">{cert.title}</h3>
                  <p className="mt-1 text-xs text-grey">{cert.description}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-grey border-t border-border-subtle pt-3">
                  <span>
                    Recipient: <strong className="text-dark">{cert.recipient_name}</strong> ·{' '}
                    {new Date(cert.issued_at).toLocaleDateString('en-IN')}
                  </span>
                  <div className="flex gap-2">
                    <Link
                      href={`/verify/${cert.certificate_code}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 font-semibold text-dark hover:bg-sage/60"
                    >
                      Verify
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                    <a
                      href={`/api/certificates/${cert.certificate_code}/pdf`}
                      className="inline-flex items-center gap-1 rounded-lg bg-forest px-3 py-1.5 font-semibold text-white hover:opacity-95"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download PDF
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* AUTOMATIC BADGES SYSTEM (EARNED & LOCKED) */}
      <Card padding="lg" className="space-y-5">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
            <Sparkles className="h-5 w-5 text-dark" aria-hidden="true" />
            Earned Achievement Badges ({earnedBadges.length})
          </h2>
          <p className="text-xs text-grey">
            Automatically awarded as you complete learning topics, build streaks, submit projects,
            and verify skills.
          </p>
        </div>

        {earnedBadges.length === 0 ? (
          <p className="rounded-xl bg-cream p-4 text-xs text-grey">
            No badges earned yet—complete your first roadmap topic or submit your first project to unlock your first badge!
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {earnedBadges.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[#09090B]/30 bg-[#FAFAFA] dark:border-white/25 dark:bg-[#18181B] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full bg-[#09090B] px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-white dark:text-[#09090B] capitalize"
                  >
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    {b.category}
                  </span>
                  <span className="text-[11px] text-grey">
                    {new Date(b.awarded_at).toLocaleDateString('en-IN')}
                  </span>
                </div>
                <p className="text-sm font-bold text-dark">{b.title}</p>
                <p className="text-xs text-grey">{b.description}</p>
              </div>
            ))}
          </div>
        )}

        {lockedBadges.length > 0 && (
          <div className="space-y-3 pt-3 border-t border-border-subtle">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-grey">
              <Lock className="h-4 w-4" aria-hidden="true" />
              Locked Badges &amp; Requirements ({lockedBadges.length})
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {lockedBadges.map((b) => (
                <div
                  key={b.key}
                  className="rounded-2xl border border-dashed border-border-subtle bg-cream/70 p-4 space-y-1.5 opacity-85"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="neutral">{b.category}</Badge>
                    <Lock className="h-3.5 w-3.5 text-grey" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-dark">{b.title}</p>
                  <p className="text-[11px] text-grey">{b.description}</p>
                  <p className="pt-1 text-[11px] font-semibold text-forest">
                    Requirement: {b.requirementLabel}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* PERSONAL PORTFOLIO ACHIEVEMENTS LOG */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-dark">
          Personal Portfolio Milestones &amp; Hackathons ({items.length})
        </h2>
        {items.length === 0 ? (
          <Card padding="lg" className="text-center py-10">
            <Award className="mx-auto h-9 w-9 text-dark" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-dark">No personal milestones logged yet</p>
            <p className="mt-1 text-xs text-grey">
              Log external hackathon wins, external certificates, or competitions to showcase on
              your profile and community feed.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <Card key={a.id} hoverable className="flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="yellow">{a.category}</Badge>
                    <span className="text-[11px] text-grey">{a.achieved_date}</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-dark">{a.title}</h3>
                  {a.issuer && <p className="text-xs font-medium text-forest">{a.issuer}</p>}
                  <p className="mt-1.5 text-xs text-grey line-clamp-3">{a.description}</p>
                </div>
                <div className="flex items-center justify-between border-t border-border-subtle pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelected(a)}
                    className="font-semibold text-forest hover:underline cursor-pointer"
                  >
                    View details
                  </button>
                  {a.is_published_to_feed && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-dark font-medium">
                      <Share2 className="h-3 w-3" aria-hidden="true" /> Shared on feed
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || 'Achievement'}
        description={selected ? `${selected.category} · ${selected.achieved_date}` : undefined}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            {selected.issuer && (
              <p className="text-xs font-semibold text-forest">Issued by: {selected.issuer}</p>
            )}
            <p className="text-dark whitespace-pre-line">{selected.description}</p>
            {selected.proof_url && (
              <a
                href={selected.proof_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest underline"
              >
                Verify Credential / Proof <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <div className="flex justify-end pt-2">
              <Button size="sm" variant="danger" onClick={() => handleDelete(selected.id)}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Achievement"
        description="Showcase a certificate, hackathon, course, or milestone."
      >
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Achievement title"
            aria-label="Achievement title"
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Category"
              className="min-h-11 rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            >
              <option value="project">Project Completion</option>
              <option value="certificate">Certificate</option>
              <option value="hackathon">Hackathon</option>
              <option value="course">Course Completion</option>
              <option value="milestone">Learning Milestone</option>
              <option value="competition">Competition Result</option>
              <option value="community">Community Contribution</option>
            </select>
            <input
              type="date"
              value={achievedDate}
              onChange={(e) => setAchievedDate(e.target.value)}
              aria-label="Date achieved"
              className="min-h-11 rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>
          <input
            type="text"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            placeholder="Organisation / Issuer (optional)"
            aria-label="Issuer"
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
          />
          <input
            type="url"
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
            placeholder="Proof or credential URL (optional)"
            aria-label="Proof URL"
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
          />
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you built, learned, or achieved..."
            aria-label="Description"
            className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
          />
          <label className="flex items-center gap-2 text-xs text-dark cursor-pointer">
            <input
              type="checkbox"
              checked={publishToFeed}
              onChange={(e) => setPublishToFeed(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
            Also share this achievement to the community feed
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Achievement
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
