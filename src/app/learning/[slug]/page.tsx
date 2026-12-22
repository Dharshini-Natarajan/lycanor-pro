import React from 'react';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { LEARNING_PATHS_CATALOG } from '@/data/learning-catalog';
import { RoadmapDetailClient } from '@/components/learning/RoadmapDetailClient';
import { ensureCatalogTopicsSynced } from '@/lib/learning/sync-path';

export const dynamic = 'force-dynamic';

export default async function LearningRoadmapDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const catalogPath = LEARNING_PATHS_CATALOG.find((p) => p.slug === slug);
  const supabase = await createServerSupabaseClient();

  const synced = await ensureCatalogTopicsSynced(slug);
  const dbPathId: string | null = synced.pathId;
  const topicIdByTitle: Record<string, string> = synced.topicIdByTitle;

  let enrolment: {
    id: string;
    learning_mode: 'guided' | 'balanced' | 'accelerated';
    progress_percent: number;
    recommended_start_module_index: number;
  } | null = null;
  let completedTopicIds: string[] = [];

  const ctx = await getCurrentUserContext();

  if (supabase && dbPathId && ctx.authenticated && ctx.userId) {
    const { data: enr } = await supabase
      .from('user_enrolments')
      .select('id, learning_mode, progress_percent, recommended_start_module_index')
      .eq('user_id', ctx.userId)
      .eq('path_id', dbPathId)
      .maybeSingle();

    if (enr) {
      enrolment = enr;
      const { data: prog } = await supabase
        .from('learning_progress')
        .select('topic_id')
        .eq('enrolment_id', enr.id)
        .eq('completed', true);
      completedTopicIds = (prog ?? []).map((p) => p.topic_id);
    }
  }

  if (!catalogPath && !dbPathId) {
    notFound();
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <RoadmapDetailClient
          path={catalogPath || LEARNING_PATHS_CATALOG[0]}
          dbPathId={dbPathId}
          topicIdByTitle={topicIdByTitle}
          authenticated={ctx.authenticated && ctx.emailVerified}
          initialEnrolment={enrolment}
          initialCompletedTopicIds={completedTopicIds}
        />
      </div>
    </AppShell>
  );
}
