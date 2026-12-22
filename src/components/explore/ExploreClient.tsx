'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, BookOpen, Flame, FolderKanban, Search, Users } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LEARNING_PATHS_CATALOG } from '@/data/learning-catalog';
import { SERVICE_DEPARTMENTS } from '@/data/services-catalog';

interface ExplorePost {
  id: string;
  caption: string;
  post_type: string;
  learning_category: string | null;
  is_official_announcement: boolean;
  created_at: string;
}

interface ExploreAchievement {
  id: string;
  title: string;
  category: string;
  description: string;
  badge_color: string;
}

interface ExploreMember {
  id: string;
  full_name: string;
  username: string | null;
  headline: string | null;
  member_type: string;
  skills: string[];
}

export function ExploreClient({
  posts,
  achievements,
  members,
  hideMembers,
}: {
  posts: ExplorePost[];
  achievements: ExploreAchievement[];
  members: ExploreMember[];
  hideMembers: boolean;
}) {
  const [query, setQuery] = useState('');
  const [selectedFocus, setSelectedFocus] = useState<
    'all' | 'projects' | 'achievements' | 'learning' | 'announcements'
  >('all');

  const q = query.trim().toLowerCase();

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (selectedFocus === 'projects' && p.post_type !== 'project') return false;
      if (
        selectedFocus === 'achievements' &&
        !['achievement', 'milestone'].includes(p.post_type)
      )
        return false;
      if (selectedFocus === 'learning' && p.post_type !== 'learning') return false;
      if (selectedFocus === 'announcements' && !p.is_official_announcement) return false;
      if (!q) return true;
      return (
        p.caption.toLowerCase().includes(q) ||
        (p.learning_category || '').toLowerCase().includes(q)
      );
    });
  }, [posts, q, selectedFocus]);

  const filteredPaths = useMemo(() => {
    if (!q) return LEARNING_PATHS_CATALOG.slice(0, 4);
    return LEARNING_PATHS_CATALOG.filter(
      (lp) =>
        lp.title.toLowerCase().includes(q) ||
        lp.category.toLowerCase().includes(q) ||
        lp.description.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [q]);

  const filteredMembers = useMemo(() => {
    if (hideMembers) return [];
    if (!q) return members.slice(0, 6);
    return members.filter(
      (m) =>
        m.full_name.toLowerCase().includes(q) ||
        (m.headline || '').toLowerCase().includes(q) ||
        (m.skills || []).some((s) => s.toLowerCase().includes(q))
    );
  }, [hideMembers, members, q]);

  return (
    <div className="space-y-8">
      {/* Header & Search */}
      <div className="rounded-2xl ly-gradient-hero p-6 sm:p-8 text-white">
        <Badge tone="yellow">Explore Ecosystem</Badge>
        <h1 className="mt-2 text-3xl font-bold">Discover LYCANOR</h1>
        <p className="mt-1 max-w-2xl text-sm text-white/80">
          Trending projects, community achievements, discussions, curated roadmaps, and featured
          builders.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="explore-search" className="visually-hidden">
              Search Explore
            </label>
            <input
              id="explore-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, skills, discussions, members..."
              className="min-h-11 w-full rounded-xl bg-white pl-10 pr-4 text-sm text-[#09090B] placeholder:text-[#71717A] border border-[#E4E4E7]"
            />
            <Search
              className="pointer-events-none absolute left-3.5 top-3 h-5 w-5 text-[#71717A]"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'projects', 'achievements', 'learning', 'announcements'] as const).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSelectedFocus(f)}
                  className={`min-h-11 rounded-xl px-3.5 text-xs font-semibold capitalize cursor-pointer ${
                    selectedFocus === f
                      ? 'bg-white text-[#09090B]'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {f}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Asymmetric Bento Discovery Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Trending Discussions & Announcements */}
        <div className="space-y-4 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
            <Flame className="h-5 w-5 text-dark" aria-hidden="true" />
            Trending Discussions &amp; Activities
          </h2>
          {filteredPosts.length === 0 ? (
            <Card>
              <p className="text-sm text-grey">
                No matching community posts yet. Publish an update in the{' '}
                <Link href="/posts" className="font-semibold text-forest underline">
                  Community Feed
                </Link>
                .
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredPosts.slice(0, 6).map((p) => (
                <Link key={p.id} href={`/posts#${p.id}`} className="block">
                  <Card hoverable padding="sm" className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={p.is_official_announcement ? 'terracotta' : 'forest'}>
                        {p.is_official_announcement ? 'LYCANOR Announcement' : p.post_type}
                      </Badge>
                      {p.learning_category && (
                        <span className="text-[11px] text-grey">{p.learning_category}</span>
                      )}
                    </div>
                    <p className="text-sm text-dark line-clamp-3">{p.caption}</p>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Community Achievements & Capabilities */}
        <div className="space-y-4 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
            <Award className="h-5 w-5 text-dark" aria-hidden="true" />
            Community Achievements
          </h2>
          {achievements.length === 0 ? (
            <Card>
              <p className="text-sm text-grey">
                Published certificates, hackathon wins, and project completions appear here.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {achievements.slice(0, 4).map((a) => (
                <Card key={a.id} hoverable padding="sm">
                  <Badge tone="yellow">{a.category}</Badge>
                  <p className="mt-1.5 text-sm font-bold text-dark">{a.title}</p>
                  <p className="mt-1 text-xs text-grey line-clamp-2">{a.description}</p>
                </Card>
              ))}
            </div>
          )}

          <Card muted padding="md">
            <h3 className="flex items-center gap-2 text-sm font-bold text-dark">
              <FolderKanban className="h-4 w-4 text-forest" aria-hidden="true" />
              Featured Capability Divisions
            </h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SERVICE_DEPARTMENTS.slice(0, 8).map((d) => (
                <Link
                  key={d.slug}
                  href={`/services/${d.slug}`}
                  className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-dark hover:border-forest"
                >
                  {d.name}
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Learning Resources */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
            <BookOpen className="h-5 w-5 text-dark" aria-hidden="true" />
            Featured Learning Roadmaps
          </h2>
          <Link href="/learning" className="text-xs font-semibold text-forest hover:underline">
            View all 24
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredPaths.map((lp) => (
            <Link key={lp.slug} href={`/learning/${lp.slug}`}>
              <Card hoverable className="h-full">
                <Badge tone="aqua">{lp.category}</Badge>
                <h3 className="mt-2.5 text-sm font-bold text-dark">{lp.title}</h3>
                <p className="mt-1 text-xs text-grey line-clamp-2">{lp.description}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Community Members (hidden from company accounts per privacy architecture) */}
      {!hideMembers && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-dark">
              <Users className="h-5 w-5 text-forest" aria-hidden="true" />
              Featured Community Members
            </h2>
            <Link href="/community" className="text-xs font-semibold text-forest hover:underline">
              Browse directory
            </Link>
          </div>
          {filteredMembers.length === 0 ? (
            <Card>
              <p className="text-sm text-grey">
                Public community profiles will appear here as members set their visibility to
                Public.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMembers.map((m) => (
                <Card key={m.id} hoverable>
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full ly-gradient-ai text-xs font-bold text-white">
                      {m.full_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      {m.username ? (
                        <Link
                          href={`/profile/${m.username}`}
                          className="text-sm font-bold text-dark hover:text-forest truncate block"
                        >
                          {m.full_name}
                        </Link>
                      ) : (
                        <p className="text-sm font-bold text-dark truncate">{m.full_name}</p>
                      )}
                      <p className="text-xs text-grey truncate">
                        {m.headline || m.member_type}
                      </p>
                    </div>
                  </div>
                  {m.skills?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {m.skills.slice(0, 4).map((s) => (
                        <Badge key={s} tone="neutral">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
