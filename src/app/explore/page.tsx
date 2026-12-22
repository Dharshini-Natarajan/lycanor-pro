import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { ExploreClient } from '@/components/explore/ExploreClient';

export const dynamic = 'force-dynamic';

export default async function ExplorePage() {
  const ctx = await getCurrentUserContext();
  const supabase = await createServerSupabaseClient();
  const adminDb = createAdminSupabaseClient();
  const db = adminDb ?? supabase;

  let posts: {
    id: string;
    caption: string;
    post_type: string;
    learning_category: string | null;
    is_official_announcement: boolean;
    created_at: string;
  }[] = [];

  let achievements: {
    id: string;
    title: string;
    category: string;
    description: string;
    badge_color: string;
  }[] = [];

  let members: {
    id: string;
    full_name: string;
    username: string | null;
    headline: string | null;
    member_type: string;
    skills: string[];
  }[] = [];

  if (db) {
    const [pRes, aRes, mRes] = await Promise.all([
      db
        .from('posts')
        .select('id, caption, post_type, learning_category, is_official_announcement, created_at')
        .eq('is_removed', false)
        .eq('visibility', 'public')
        .order('created_at', { ascending: false })
        .limit(20),
      db
        .from('achievements')
        .select('id, title, category, description, badge_color')
        .eq('is_published_to_feed', true)
        .order('created_at', { ascending: false })
        .limit(8),
      ctx.role !== 'company'
        ? db
            .from('profiles')
            .select('id, full_name, username, headline, member_type, skills')
            .eq('profile_visibility', 'public')
            .eq('account_status', 'active')
            .neq('role', 'company')
            .order('created_at', { ascending: false })
            .limit(9)
        : Promise.resolve({ data: [] }),
    ]);

    posts = pRes.data ?? [];
    achievements = aRes.data ?? [];
    members = (mRes.data as typeof members) ?? [];
  }

  return (
    <AppShell showRightSidebar={ctx.authenticated && ctx.emailVerified}>
      <ExploreClient
        posts={posts}
        achievements={achievements}
        members={members}
        hideMembers={ctx.role === 'company'}
      />
    </AppShell>
  );
}
