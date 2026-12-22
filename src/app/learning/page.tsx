import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Compass } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isAiConfigured } from '@/lib/ai/provider';
import { LEARNING_PATHS_CATALOG } from '@/data/learning-catalog';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StudyPlannerClient } from '@/components/learning/StudyPlannerClient';
import { CustomRoadmapPanel } from '@/components/learning/CustomRoadmapPanel';

export const dynamic = 'force-dynamic';

export default async function LearningCatalogPage() {
  const ctx = await getCurrentUserContext();
  const ai = isAiConfigured();
  const supabase = await createServerSupabaseClient();

  let dbPaths: {
    id: string;
    slug: string;
    title: string;
    category: string;
    description: string;
    estimated_hours: number;
    difficulty: string;
  }[] = [];

  if (supabase) {
    const { data } = await supabase
      .from('learning_paths')
      .select('id, slug, title, category, description, estimated_hours, difficulty')
      .eq('is_published', true)
      .order('title');
    dbPaths = data ?? [];
  }

  const pathsToDisplay =
    dbPaths.length > 0
      ? dbPaths
      : LEARNING_PATHS_CATALOG.map((p) => ({
          id: p.slug,
          slug: p.slug,
          title: p.title,
          category: p.category,
          description: p.description,
          estimated_hours: p.estimatedHours,
          difficulty: p.difficulty,
        }));

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 md:flex-row md:items-end">
          <div>
            <Badge tone="olive">100% Free Structured Education</Badge>
            <h1 className="mt-2 text-3xl font-bold text-dark">
              Learning Roadmaps &amp; Daily Study Planner
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-grey">
              Choose from 24 structured skill pathways. Every roadmap guides you on what to study,
              how deeply to understand each topic, how to practise, and what real projects to
              build.
            </p>
          </div>
          <Link
            href="/study-studio"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-medium text-white"
          >
            Open Study Studio &amp; Lyca
          </Link>
        </div>

        {/* Daily Study Planner & Timer (visible to authenticated learners) */}
        {ctx.authenticated && ctx.emailVerified && <StudyPlannerClient />}

        {/* Custom AI Career-Goal Roadmap Generator */}
        {ctx.authenticated && ctx.emailVerified && (
          <CustomRoadmapPanel aiConfigured={ai.configured} />
        )}

        {/* All Learning Paths Grid */}
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-dark">
            <Compass className="h-5 w-5 text-forest" aria-hidden="true" />
            All Structured Learning Pathways ({pathsToDisplay.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pathsToDisplay.map((path) => (
              <Card key={path.slug} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="neutral">{path.category}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-grey">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {path.estimated_hours}h
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-dark">{path.title}</h3>
                  <p className="mt-1.5 line-clamp-3 text-xs text-grey">{path.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                  <span className="inline-flex items-center gap-1 text-xs text-olive">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {path.difficulty}
                  </span>
                  <Link
                    href={`/learning/${path.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
                  >
                    Open roadmap
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
