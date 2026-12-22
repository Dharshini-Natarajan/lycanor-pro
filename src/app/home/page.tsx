import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  FolderKanban,
  MessageSquare,
  Shield,
  Sparkles,
  Target,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PostsFeedClient } from '@/components/posts/PostsFeedClient';

export const dynamic = 'force-dynamic';

export default async function HomeDashboardPage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) redirect('/');
  if (!ctx.authenticated) redirect('/auth/login');
  if (!ctx.emailVerified) redirect('/auth/verify');

  const supabase = await createServerSupabaseClient();
  const userId = ctx.userId!;
  const todayFormatted = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  let completedTopics = 0;
  let totalStudyMinutes = 0;
  let streakCount = 0;
  let assignedProjects = 0;
  type ActiveEnrolment = {
    progress_percent: number;
    learning_paths: { title: string; slug: string } | null;
  };
  let activeEnrolment: ActiveEnrolment | null = null;

  let companyProjectsCount = 0;
  let companyEnquiriesCount = 0;

  let recentMessagesCount = 0;

  if (supabase && ctx.userId) {
    const { count } = await supabase
      .from('conversations')
      .select('id', { count: 'exact', head: true });
    recentMessagesCount = count ?? 0;
  }

  if (supabase && ctx.role === 'learner') {
    const [enrolRes, topicsRes, sessionsRes, schedRes, assignRes] = await Promise.all([
      supabase
        .from('user_enrolments')
        .select('progress_percent, learning_paths(title, slug)')
        .eq('user_id', userId)
        .eq('status', 'active')
        .limit(1)
        .maybeSingle(),
      supabase
        .from('learning_progress')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('completed', true),
      supabase.from('study_sessions').select('duration_seconds').eq('user_id', userId),
      supabase
        .from('study_schedules')
        .select('streak_count')
        .eq('user_id', userId)
        .maybeSingle(),
      supabase
        .from('project_assignments')
        .select('id', { count: 'exact', head: true })
        .eq('partner_user_id', userId)
        .eq('status', 'active'),
    ]);

    activeEnrolment = enrolRes.data as unknown as ActiveEnrolment | null;
    completedTopics = topicsRes.count ?? 0;
    totalStudyMinutes = Math.round(
      (sessionsRes.data ?? []).reduce((s, r) => s + (r.duration_seconds || 0), 0) / 60
    );
    streakCount = schedRes.data?.streak_count ?? 0;
    assignedProjects = assignRes.count ?? 0;
  } else if (supabase && ctx.role === 'company' && ctx.company) {
    const [pRes, eRes] = await Promise.all([
      supabase
        .from('company_projects')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', ctx.company.id),
      supabase
        .from('service_enquiries')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', ctx.company.id),
    ]);
    companyProjectsCount = pRes.count ?? 0;
    companyEnquiriesCount = eRes.count ?? 0;
  }

  const displayName =
    ctx.role === 'company'
      ? ctx.company?.company_name || ctx.profile?.full_name || 'Organisation'
      : ctx.profile?.full_name || 'Member';

  return (
    <AppShell requireVerified showRightSidebar>
      <div className="space-y-6">
        {/* Personalized Welcome Strip */}
        <Card padding="md" className="ly-gradient-hero text-white border-0">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
                <span>{todayFormatted}</span>
                <span>·</span>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-[#E4E4E7]">
                  {ctx.role === 'company'
                    ? 'Organisation Account'
                    : ctx.role === 'admin'
                    ? 'Administrator'
                    : ctx.profile?.member_type || 'Learner'}
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold">Welcome back, {displayName}</h1>
              <p className="mt-1 text-xs text-white/80">
                {ctx.role === 'company'
                  ? 'Manage service requirements, review approved deliverables, and stay connected with LYCANOR.'
                  : 'Keep building momentum across your roadmap, Study Studio, and community feed.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              {ctx.role === 'learner' && (
                <>
                  <Link
                    href="/learning"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-semibold text-[#09090B]"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    My Roadmap
                  </Link>
                  <Link
                    href="/opportunities"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 text-xs font-semibold text-white"
                  >
                    <Target className="h-3.5 w-3.5" aria-hidden="true" />
                    Opportunities
                  </Link>
                </>
              )}
              {ctx.role === 'company' && (
                <Link
                  href="/services#enquiry"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-semibold text-[#09090B]"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  Submit Requirement
                </Link>
              )}
              {ctx.role === 'admin' && (
                <Link
                  href="/admin"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-semibold text-[#09090B]"
                >
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  Admin Control Centre
                </Link>
              )}
            </div>
          </div>
        </Card>

        {/* Compact Role Stats Row */}
        {ctx.role === 'learner' && (
          <div className="grid gap-3 sm:grid-cols-4">
            <Card padding="sm">
              <div className="flex items-center justify-between text-xs text-grey">
                <span>Streak</span>
                <Sparkles className="h-3.5 w-3.5 text-dark" aria-hidden="true" />
              </div>
              <p className="mt-1 text-xl font-bold text-dark">{streakCount}d</p>
            </Card>
            <Card padding="sm">
              <div className="flex items-center justify-between text-xs text-grey">
                <span>Topics Done</span>
                <CheckCircle2 className="h-3.5 w-3.5 text-dark" aria-hidden="true" />
              </div>
              <p className="mt-1 text-xl font-bold text-dark">{completedTopics}</p>
            </Card>
            <Card padding="sm">
              <div className="flex items-center justify-between text-xs text-grey">
                <span>Study Time</span>
                <Clock className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
              </div>
              <p className="mt-1 text-xl font-bold text-dark">
                {(totalStudyMinutes / 60).toFixed(1)}h
              </p>
            </Card>
            <Card padding="sm">
              <div className="flex items-center justify-between text-xs text-grey">
                <span>Projects</span>
                <FolderKanban className="h-3.5 w-3.5 text-dark" aria-hidden="true" />
              </div>
              <p className="mt-1 text-xl font-bold text-dark">{assignedProjects}</p>
            </Card>
          </div>
        )}

        {ctx.role === 'learner' && activeEnrolment?.learning_paths && (
          <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-forest">
                Active Roadmap: {activeEnrolment.learning_paths.title}
              </p>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-sage">
                <div
                  className="h-full ly-gradient-ai"
                  style={{ width: `${activeEnrolment.progress_percent}%` }}
                />
              </div>
            </div>
            <Link
              href={`/learning/${activeEnrolment.learning_paths.slug}`}
              className="rounded-xl bg-forest px-3.5 py-2 text-xs font-semibold text-white"
            >
              Resume ({activeEnrolment.progress_percent}%)
            </Link>
          </Card>
        )}

        {ctx.role === 'company' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Card padding="sm">
              <p className="text-xs text-grey">Active Authorised Projects</p>
              <p className="mt-1 text-2xl font-bold text-dark">{companyProjectsCount}</p>
              <Link href="/projects" className="mt-1 inline-block text-xs font-semibold text-forest underline">
                Open Project Portal
              </Link>
            </Card>
            <Card padding="sm">
              <p className="text-xs text-grey">Submitted Requirements</p>
              <p className="mt-1 text-2xl font-bold text-dark">{companyEnquiriesCount}</p>
              <Badge tone="olive" className="mt-1">
                Coordinated by LYCANOR
              </Badge>
            </Card>
          </div>
        )}

        {/* Compact Messages with LYCANOR Preview */}
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage text-forest">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-dark">
                Messages with LYCANOR Administration
              </p>
              <p className="text-[11px] text-grey">
                {recentMessagesCount > 0
                  ? `${recentMessagesCount} active support or project conversation(s).`
                  : 'Need help with a roadmap, technical issue, or project? Message LYCANOR directly.'}
              </p>
            </div>
          </div>
          <Link
            href="/messages"
            className="rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-forest hover:bg-sage/60"
          >
            Open Messages
          </Link>
        </Card>

        {/* Central Social-Professional Feed + Stories */}
        <PostsFeedClient
          authenticated={ctx.authenticated && ctx.emailVerified}
          currentUserId={ctx.userId}
          role={ctx.role}
          showStories
        />
      </div>
    </AppShell>
  );
}
