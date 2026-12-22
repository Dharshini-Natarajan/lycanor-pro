import React from 'react';
import Link from 'next/link';
import { Award, BookOpen, Flame, Sparkles, TrendingUp } from 'lucide-react';
import { LycaMascot } from '@/components/brand/LycaMascot';
import { LEARNING_PATHS_CATALOG } from '@/data/learning-catalog';

export function RightSidebar({
  trendingTags = ['fullstack', 'generative-ai', 'ui-ux', 'python', 'data-analytics'],
  recentAchievements = [],
  upcomingActivities = [],
}: {
  trendingTags?: string[];
  recentAchievements?: { id: string; title: string; category: string }[];
  upcomingActivities?: { id: string; caption: string }[];
}) {
  const recommendedCourses = LEARNING_PATHS_CATALOG.slice(0, 3);

  return (
    <aside aria-label="Ecosystem highlights" className="hidden xl:block w-76 shrink-0">
      <div className="sticky top-20 space-y-4">
        {/* Lyca AI Assistant Widget */}
        <div className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-[0_2px_10px_rgba(9,9,11,0.04)]">
          <div className="flex items-center gap-3">
            <LycaMascot size={42} />
            <div>
              <p className="text-sm font-bold text-dark">Lyca AI Assistant</p>
              <p className="text-xs text-grey">Career, roadmap &amp; study coach</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-grey">
            Ask Lyca to explain tough concepts, tailor your resume to a role, or summarise notes.
          </p>
          <div className="mt-3 flex gap-2">
            <Link
              href="/study-studio"
              className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl ly-gradient-ai px-3 text-xs font-semibold text-white hover:opacity-95"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Open Studio
            </Link>
            <Link
              href="/resume"
              className="inline-flex min-h-9 items-center justify-center rounded-xl border border-border-subtle px-3 text-xs font-medium text-dark hover:bg-sage/60"
            >
              Resume AI
            </Link>
          </div>
        </div>

        {/* Trending Discussions */}
        <div className="rounded-2xl border border-border-subtle bg-surface p-4">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-grey">
            <TrendingUp className="h-3.5 w-3.5 text-dark" aria-hidden="true" />
            Trending Discussions
          </h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {trendingTags.map((tag) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="rounded-full border border-border-subtle bg-cream px-2.5 py-1 text-xs font-medium text-forest hover:bg-sage"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>

        {/* Recommended Courses */}
        <div className="rounded-2xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-grey">
              <BookOpen className="h-3.5 w-3.5 text-dark" aria-hidden="true" />
              Recommended Roadmaps
            </h2>
            <Link href="/learning" className="text-[11px] font-semibold text-forest hover:underline">
              All
            </Link>
          </div>
          <ul className="mt-3 space-y-2">
            {recommendedCourses.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/learning/${c.slug}`}
                  className="block rounded-xl bg-cream p-2.5 text-xs hover:bg-sage/70 transition-colors"
                >
                  <p className="font-semibold text-dark line-clamp-1">{c.title}</p>
                  <p className="mt-0.5 text-[11px] text-grey">
                    {c.category} · {c.estimatedHours}h
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Featured Achievements & Activities */}
        <div className="rounded-2xl border border-border-subtle bg-surface p-4">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-grey">
            <Award className="h-3.5 w-3.5 text-dark" aria-hidden="true" />
            Featured Achievements
          </h2>
          {recentAchievements.length === 0 && upcomingActivities.length === 0 ? (
            <p className="mt-2.5 text-xs text-grey">
              Share your project completions and certifications in{' '}
              <Link href="/achievements" className="font-semibold text-forest underline">
                Achievements
              </Link>{' '}
              to inspire the community.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {recentAchievements.slice(0, 3).map((a) => (
                <li key={a.id} className="flex items-center gap-2 rounded-lg bg-cream p-2">
                  <Flame className="h-3.5 w-3.5 shrink-0 text-grey" aria-hidden="true" />
                  <span className="truncate font-medium text-dark">{a.title}</span>
                </li>
              ))}
              {upcomingActivities.slice(0, 2).map((act) => (
                <li key={act.id} className="rounded-lg bg-sage/55 p-2 text-dark line-clamp-2">
                  {act.caption}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
