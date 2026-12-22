import React from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ProfileClient } from '@/components/profile/ProfileClient';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) redirect('/');
  if (!ctx.authenticated) redirect('/auth/login');
  if (!ctx.emailVerified) redirect('/auth/verify');

  const supabase = await createServerSupabaseClient();
  const userId = ctx.userId!;

  const [enrolmentsRes, finalProjectsRes, postsRes, achRes, folRes, badgesRes, certsRes] = supabase
    ? await Promise.all([
        supabase
          .from('user_enrolments')
          .select('id, status, progress_percent, learning_paths(title, slug)')
          .eq('user_id', userId),
        supabase
          .from('final_projects')
          .select('id, title, status, github_url, tech_stack')
          .eq('user_id', userId),
        supabase
          .from('posts')
          .select('id, caption, learning_category, created_at')
          .eq('author_id', userId)
          .eq('is_removed', false)
          .order('created_at', { ascending: false })
          .limit(6),
        supabase
          .from('achievements')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId),
        supabase
          .from('user_follows')
          .select('id', { count: 'exact', head: true })
          .eq('following_id', userId),
        supabase
          .from('earned_badges')
          .select('id, badge_key, title, category, description, badge_color, awarded_at')
          .eq('user_id', userId)
          .order('awarded_at', { ascending: false }),
        supabase
          .from('certificates')
          .select('id, certificate_code, title, issued_at, verification_status')
          .eq('user_id', userId)
          .order('issued_at', { ascending: false }),
      ])
    : [
        { data: [] },
        { data: [] },
        { data: [] },
        { count: 0 },
        { count: 0 },
        { data: [] },
        { data: [] },
      ];

  return (
    <AppShell requireVerified>
      <ProfileClient
        role={ctx.role || 'learner'}
        profile={ctx.profile}
        company={ctx.company}
        enrolments={(enrolmentsRes.data as unknown[]) ?? []}
        finalProjects={(finalProjectsRes.data as unknown[]) ?? []}
        posts={(postsRes.data as unknown[]) ?? []}
        achievementsCount={achRes.count ?? 0}
        followersCount={folRes.count ?? 0}
        earnedBadges={(badgesRes.data as unknown[]) ?? []}
        certificates={(certsRes.data as unknown[]) ?? []}
      />
    </AppShell>
  );
}
