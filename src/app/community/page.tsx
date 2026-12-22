import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { CommunityClient } from '@/components/community/CommunityClient';
import { Alert } from '@/components/ui/Alert';

export const dynamic = 'force-dynamic';

export default async function CommunityPage() {
  const ctx = await getCurrentUserContext();
  const supabase = await createServerSupabaseClient();

  if (ctx.role === 'company') {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl py-8">
          <Alert tone="info" title="Community Directory Restricted for Company Accounts">
            In line with LYCANOR&apos;s managed delivery model, company accounts do not browse
            individual learner profiles directly. Please explore public activities on Explore or
            submit project requirements under Services.
          </Alert>
        </div>
      </AppShell>
    );
  }

  let members: {
    id: string;
    full_name: string;
    username: string | null;
    headline: string | null;
    member_type: string;
    skills: string[];
    country: string;
  }[] = [];
  let followingIds: string[] = [];

  if (supabase) {
    const visList = ctx.authenticated ? ['public', 'community'] : ['public'];
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, username, headline, member_type, skills, country')
      .in('profile_visibility', visList)
      .eq('account_status', 'active')
      .neq('role', 'company')
      .order('created_at', { ascending: false })
      .limit(50);

    members = (data as typeof members) ?? [];

    if (ctx.authenticated && ctx.userId) {
      const { data: fRows } = await supabase
        .from('user_follows')
        .select('following_id')
        .eq('follower_id', ctx.userId);
      followingIds = (fRows ?? []).map((r) => r.following_id);
    }
  }

  return (
    <AppShell>
      <CommunityClient
        members={members}
        initialFollowingIds={followingIds}
        currentUserId={ctx.userId}
        authenticated={ctx.authenticated && ctx.emailVerified}
      />
    </AppShell>
  );
}
