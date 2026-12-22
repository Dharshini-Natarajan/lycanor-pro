import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { PostsFeedClient } from '@/components/posts/PostsFeedClient';

export const dynamic = 'force-dynamic';

export default async function PostsPage() {
  const ctx = await getCurrentUserContext();

  return (
    <AppShell showRightSidebar>
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-dark">Community Feed</h1>
            <p className="text-xs text-grey">
              Project showcases, achievements, learning logs, and LYCANOR highlights.
            </p>
          </div>
        </div>
        <PostsFeedClient
          authenticated={ctx.authenticated && ctx.emailVerified}
          currentUserId={ctx.userId}
          role={ctx.role}
        />
      </div>
    </AppShell>
  );
}
