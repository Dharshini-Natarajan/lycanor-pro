import React from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { getCurrentUserContext } from '@/lib/auth/session';
import { SERVICE_DEPARTMENTS } from '@/data/services-catalog';
import { LEARNING_PATHS_CATALOG } from '@/data/learning-catalog';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function GlobalSearchPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await props.searchParams;
  const qRaw = typeof sp.q === 'string' ? sp.q : '';
  const q = qRaw.trim().toLowerCase();
  const ctx = await getCurrentUserContext();
  const supabase = await createServerSupabaseClient();

  const results: { type: string; title: string; subtitle: string; href: string }[] = [];

  if (q) {
    for (const dept of SERVICE_DEPARTMENTS) {
      if (
        dept.name.toLowerCase().includes(q) ||
        dept.description.toLowerCase().includes(q) ||
        dept.groups.some((g) => g.items.some((i) => i.toLowerCase().includes(q)))
      ) {
        results.push({
          type: 'Service',
          title: dept.name,
          subtitle: dept.description,
          href: `/services/${dept.slug}`,
        });
      }
    }

    if (ctx.role !== 'company') {
      for (const lp of LEARNING_PATHS_CATALOG) {
        if (
          lp.title.toLowerCase().includes(q) ||
          lp.category.toLowerCase().includes(q) ||
          lp.description.toLowerCase().includes(q)
        ) {
          results.push({
            type: 'Learning Path',
            title: lp.title,
            subtitle: `${lp.category} · ${lp.estimatedHours}h`,
            href: `/learning/${lp.slug}`,
          });
        }
      }
    }

    if (supabase && ctx.authenticated && ctx.emailVerified) {
      const safePattern = `%${q.replace(/[%_]/g, '')}%`;
      let postsQuery = supabase
        .from('posts')
        .select('id, caption, learning_category, is_official_announcement')
        .eq('is_removed', false)
        .ilike('caption', safePattern)
        .limit(8);
      if (ctx.role === 'company') {
        postsQuery = postsQuery.or('visibility.eq.public,is_official_announcement.eq.true');
      }
      const { data: posts } = await postsQuery;
      for (const p of posts ?? []) {
        results.push({
          type: p.is_official_announcement ? 'Announcement' : 'Post',
          title: p.caption.slice(0, 90),
          subtitle: p.learning_category || 'Community',
          href: `/posts#${p.id}`,
        });
      }
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-dark">Global Search</h1>

        <search>
          <form action="/search" method="GET" className="flex gap-2">
            <label htmlFor="page-search" className="visually-hidden">
              Search LYCANOR
            </label>
            <div className="relative flex-1">
              <input
                id="page-search"
                name="q"
                type="search"
                defaultValue={qRaw}
                placeholder="Search learning paths, services, announcements, authorised projects..."
                className="min-h-12 w-full rounded-xl border border-border-subtle bg-surface pl-10 pr-4 text-sm"
              />
              <Search
                className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-grey"
                aria-hidden="true"
              />
            </div>
            <button
              type="submit"
              className="min-h-12 rounded-xl bg-forest px-5 text-sm font-medium text-white cursor-pointer"
            >
              Search
            </button>
          </form>
        </search>

        {q && (
          <div className="space-y-3">
            <p className="text-xs text-grey">
              Showing {results.length} authorised result(s) for &ldquo;{qRaw}&rdquo;
            </p>
            {results.length === 0 ? (
              <Card>
                <p className="text-sm text-grey">No matching authorised records found.</p>
              </Card>
            ) : (
              results.map((r, i) => (
                <Link key={`${r.href}-${i}`} href={r.href} className="block">
                  <Card className="hover:border-forest transition-colors">
                    <Badge tone="olive">{r.type}</Badge>
                    <h2 className="mt-2 text-base font-semibold text-dark">{r.title}</h2>
                    <p className="mt-1 text-xs text-grey line-clamp-2">{r.subtitle}</p>
                  </Card>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
