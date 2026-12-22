import React from 'react';
import Link from 'next/link';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { SiteHeader, type HeaderUserSummary } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { LeftSidebar } from '@/components/layout/LeftSidebar';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { FloatingLycaWidget } from '@/components/studio/FloatingLycaWidget';
import { StudyReminderWatcher } from '@/components/learning/StudyReminderWatcher';
import { Alert } from '@/components/ui/Alert';

export async function AppShell({
  children,
  requireVerified = false,
  workspaceLayout = true,
  showRightSidebar = false,
}: {
  children: React.ReactNode;
  requireVerified?: boolean;
  workspaceLayout?: boolean;
  showRightSidebar?: boolean;
}) {
  const ctx = await getCurrentUserContext();
  let unreadNotifications = 0;
  let unreadMessages = 0;
  let recentAchievements: { id: string; title: string; category: string }[] = [];
  let upcomingActivities: { id: string; caption: string }[] = [];

  if (ctx.authenticated && ctx.userId) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const [{ count }, partRes, achRes, actRes] = await Promise.all([
        supabase
          .from('notifications')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', ctx.userId)
          .eq('is_read', false),
        supabase
          .from('conversation_participants')
          .select('conversation_id, last_read_at, conversations(updated_at)')
          .eq('user_id', ctx.userId)
          .limit(30),
        showRightSidebar
          ? supabase
              .from('achievements')
              .select('id, title, category')
              .eq('is_published_to_feed', true)
              .order('created_at', { ascending: false })
              .limit(3)
          : Promise.resolve({ data: [] }),
        showRightSidebar
          ? supabase
              .from('posts')
              .select('id, caption')
              .eq('is_official_announcement', true)
              .eq('is_removed', false)
              .order('created_at', { ascending: false })
              .limit(2)
          : Promise.resolve({ data: [] }),
      ]);
      unreadNotifications = count ?? 0;
      for (const p of partRes.data ?? []) {
        const conv = p.conversations as unknown as { updated_at?: string } | null;
        if (
          conv?.updated_at &&
          (!p.last_read_at || new Date(conv.updated_at).getTime() > new Date(p.last_read_at).getTime())
        ) {
          unreadMessages += 1;
        }
      }
      recentAchievements = (achRes.data as typeof recentAchievements) ?? [];
      upcomingActivities = (actRes.data as typeof upcomingActivities) ?? [];
    }
  }

  const headerUser: HeaderUserSummary = {
    authenticated: ctx.authenticated,
    emailVerified: ctx.emailVerified,
    role: ctx.role,
    fullName: ctx.profile?.full_name ?? ctx.company?.company_name ?? null,
    unreadNotifications,
    unreadMessages,
  };

  const useWorkspace = workspaceLayout && ctx.authenticated && ctx.emailVerified;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--ly-bg)] text-[var(--ly-text)] pb-16 lg:pb-0">
      <SiteHeader user={headerUser} />

      <div className="flex-1">
        {!ctx.configured && (
          <div className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6">
            <Alert tone="warning" title="Environment Configuration Needed">
              Supabase environment variables are not configured yet. Public pages and catalogs
              work, while authentication and persistent data require{' '}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{' '}
              in <code>.env.local</code>.
            </Alert>
          </div>
        )}

        {ctx.authenticated && !ctx.emailVerified && requireVerified ? (
          <main id="main-content" className="mx-auto max-w-2xl px-4 py-12">
            <Alert tone="warning" title="Email Verification Required">
              Please verify your email address before accessing protected LYCANOR features.{' '}
              <Link href="/auth/verify" className="font-semibold underline">
                Manage verification
              </Link>
              .
            </Alert>
          </main>
        ) : useWorkspace ? (
          <div className="mx-auto flex max-w-[1440px] items-start gap-6 px-4 py-6 sm:px-6">
            <LeftSidebar
              role={ctx.role}
              unreadNotifications={unreadNotifications}
              unreadMessages={unreadMessages}
            />
            <main id="main-content" className="min-w-0 flex-1">
              {children}
            </main>
            {showRightSidebar && (
              <RightSidebar
                recentAchievements={recentAchievements}
                upcomingActivities={upcomingActivities}
              />
            )}
          </div>
        ) : (
          <main id="main-content">{children}</main>
        )}
      </div>

      <FloatingLycaWidget authenticated={ctx.authenticated && ctx.emailVerified} />
      <StudyReminderWatcher authenticated={ctx.authenticated && ctx.emailVerified} />
      <MobileBottomNav authenticated={ctx.authenticated && ctx.emailVerified} />
      <SiteFooter />
    </div>
  );
}
