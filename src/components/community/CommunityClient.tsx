'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { UserCheck, UserPlus, Users } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface MemberRow {
  id: string;
  full_name: string;
  username: string | null;
  headline: string | null;
  member_type: string;
  skills: string[];
  country: string;
}

const MEMBER_TYPES = [
  { id: 'all', label: 'All Members' },
  { id: 'student', label: 'Students' },
  { id: 'job_seeker', label: 'Job Seekers' },
  { id: 'freelancer', label: 'Freelancers' },
  { id: 'professional', label: 'Professionals' },
  { id: 'alumni', label: 'Alumni' },
  { id: 'staff', label: 'Staff' },
  { id: 'guest', label: 'Guests' },
];

export function CommunityClient({
  members,
  initialFollowingIds,
  currentUserId,
  authenticated,
}: {
  members: MemberRow[];
  initialFollowingIds: string[];
  currentUserId: string | null;
  authenticated: boolean;
}) {
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [followingIds, setFollowingIds] = useState<string[]>(initialFollowingIds);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (filterType !== 'all' && m.member_type !== filterType) return false;
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        (m.headline || '').toLowerCase().includes(q) ||
        (m.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [filterType, members, search]);

  const toggleFollow = async (targetId: string) => {
    const res = await fetch('/api/community/follow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUserId: targetId }),
    });
    if (res.ok) {
      const json = (await res.json()) as { following?: boolean };
      setFollowingIds((prev) =>
        json.following ? [...prev, targetId] : prev.filter((id) => id !== targetId)
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-dark">
          <Users className="h-6 w-6 text-forest" aria-hidden="true" />
          LYCANOR Community Directory
        </h1>
        <p className="text-sm text-grey">
          Connect with students, job seekers, freelancers, working professionals, alumni, staff,
          and guests sharing the ecosystem.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {MEMBER_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterType(t.id)}
              className={`min-h-9 rounded-xl border px-3 text-xs font-medium cursor-pointer ${
                filterType === t.id
                  ? 'border-forest bg-forest text-white'
                  : 'border-border-subtle bg-surface text-dark hover:bg-sage/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by name or skill..."
          aria-label="Filter community members"
          className="min-h-10 w-full sm:w-60 rounded-xl border border-border-subtle bg-surface px-3 text-xs"
        />
      </div>

      {visible.length === 0 ? (
        <Card>
          <p className="text-sm text-grey">
            No public profiles match this filter yet. Members control visibility in their profile
            settings.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((m) => {
            const isFollowing = followingIds.includes(m.id);
            const isSelf = currentUserId === m.id;
            return (
              <Card key={m.id} hoverable className="flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full ly-gradient-ai text-xs font-bold text-white">
                        {m.full_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        {m.username ? (
                          <Link
                            href={`/profile/${m.username}`}
                            className="text-sm font-bold text-dark hover:text-forest"
                          >
                            {m.full_name}
                          </Link>
                        ) : (
                          <p className="text-sm font-bold text-dark">{m.full_name}</p>
                        )}
                        <p className="text-xs text-grey">{m.headline || m.country}</p>
                      </div>
                    </div>
                    <Badge tone="aqua">{m.member_type.replace('_', ' ')}</Badge>
                  </div>
                  {m.skills?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {m.skills.slice(0, 5).map((sk) => (
                        <Badge key={sk} tone="neutral">
                          {sk}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {authenticated && !isSelf && (
                  <button
                    type="button"
                    onClick={() => toggleFollow(m.id)}
                    className={`inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                      isFollowing
                        ? 'border-border-subtle bg-sage text-dark'
                        : 'border-forest bg-forest text-white'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" aria-hidden="true" /> Connected
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" /> Connect
                      </>
                    )}
                  </button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
