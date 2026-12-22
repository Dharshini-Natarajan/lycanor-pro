import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Award, CheckCircle2, GitBranch, Globe } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';

export const dynamic = 'force-dynamic';

export default async function PublicMemberProfilePage(props: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await props.params;
  const ctx = await getCurrentUserContext();

  if (ctx.role === 'company') {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl py-10">
          <Alert tone="info" title="Learner Profiles Protected">
            Company accounts partner with LYCANOR administration directly rather than browsing
            individual learner profiles.
          </Alert>
        </div>
      </AppShell>
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) notFound();

  const { data: member } = await supabase
    .from('profiles')
    .select(
      'id, full_name, username, member_type, headline, bio, education, skills, verified_skills, country, github_url, portfolio_url, experience, certifications, profile_visibility'
    )
    .eq('username', username.toLowerCase())
    .eq('account_status', 'active')
    .neq('role', 'company')
    .maybeSingle();

  if (!member) notFound();
  if (member.profile_visibility === 'private' && member.id !== ctx.userId) notFound();
  if (member.profile_visibility === 'community' && !ctx.authenticated) notFound();

  const [postsRes, achRes, badgesRes] = await Promise.all([
    supabase
      .from('posts')
      .select('id, caption, post_type, created_at')
      .eq('author_id', member.id)
      .eq('is_removed', false)
      .eq('visibility', 'public')
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('achievements')
      .select('id, title, category, issuer, achieved_date')
      .eq('user_id', member.id)
      .eq('is_published_to_feed', true)
      .limit(6),
    supabase
      .from('earned_badges')
      .select('id, title, category, badge_color, awarded_at')
      .eq('user_id', member.id)
      .order('awarded_at', { ascending: false })
      .limit(10),
  ]);

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <Card padding="none" className="overflow-hidden">
          <div className="h-32 ly-gradient-hero" />
          <div className="px-6 pb-6">
            <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-surface ly-gradient-ai text-2xl font-extrabold text-white">
                  {member.full_name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-dark">{member.full_name}</h1>
                    <Badge tone="aqua">{member.member_type || 'member'}</Badge>
                  </div>
                  <p className="text-xs text-grey">
                    @{member.username} · {member.country}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {member.github_url && (
                  <a
                    href={member.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-border-subtle px-3 py-1.5 text-xs font-medium"
                  >
                    <GitBranch className="h-3.5 w-3.5" aria-hidden="true" /> GitHub
                  </a>
                )}
                {member.portfolio_url && (
                  <a
                    href={member.portfolio_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-border-subtle px-3 py-1.5 text-xs font-medium"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" /> Portfolio
                  </a>
                )}
              </div>
            </div>
            {member.headline && <p className="mt-3 text-sm font-medium text-forest">{member.headline}</p>}
            {member.bio && <p className="mt-2 text-sm text-dark">{member.bio}</p>}
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-dark">Skills &amp; Verification</h2>
            {(member.verified_skills || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {member.verified_skills.map((s: string) => (
                  <Badge key={s} tone="success">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    {s}
                  </Badge>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              {(member.skills || []).map((s: string) => (
                <Badge key={s} tone="neutral">
                  {s}
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="flex items-center gap-1.5 text-base font-bold text-dark">
              <Award className="h-4 w-4 text-dark" aria-hidden="true" />
              Badges &amp; Published Achievements
            </h2>
            {(badgesRes.data ?? []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pb-1">
                {(badgesRes.data ?? []).map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                    style={{ backgroundColor: b.badge_color || '#09090B' }}
                  >
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    {b.title}
                  </span>
                ))}
              </div>
            )}
            {(achRes.data ?? []).length === 0 && (badgesRes.data ?? []).length === 0 ? (
              <p className="text-xs text-grey">No published achievements yet.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {(achRes.data ?? []).map((a) => (
                  <li key={a.id} className="rounded-xl bg-cream p-2.5">
                    <strong className="text-dark">{a.title}</strong> ({a.category})
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {(postsRes.data ?? []).length > 0 && (
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-dark">Recent Activity Posts</h2>
            <div className="space-y-2">
              {(postsRes.data ?? []).map((p) => (
                <Link
                  key={p.id}
                  href={`/posts#${p.id}`}
                  className="block rounded-xl bg-cream p-3 text-xs hover:bg-sage/60"
                >
                  <Badge tone="forest">{p.post_type}</Badge>
                  <p className="mt-1 text-dark line-clamp-2">{p.caption}</p>
                </Link>
              ))}
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
