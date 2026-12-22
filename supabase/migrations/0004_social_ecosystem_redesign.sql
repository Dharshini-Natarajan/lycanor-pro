-- =============================================================================
-- LYCANOR — Migration 0004: Social-Professional Ecosystem Redesign Extensions
-- =============================================================================
-- Non-destructive extension of the existing unified schema to support:
-- - Community member types (student, job_seeker, freelancer, professional, staff, alumni, guest)
-- - Enhanced profiles (username, cover_url, experience, certifications, resume, target_role)
-- - Follow / connection graph (user_follows)
-- - Stories & Highlights (stories)
-- - Achievements & Activity Center (achievements)
-- - Admin-controlled Opportunities (opportunities, opportunity_interests)
-- - Resume & JD Tailoring workspace (resume_analyses)
-- - Richer Posts (post_type, skills_tags) & Nested Comment Replies (parent_comment_id)

-- 1. Extend profiles
alter table public.profiles
  add column if not exists username text unique,
  add column if not exists cover_url text,
  add column if not exists member_type text not null default 'student'
    check (member_type in ('student', 'job_seeker', 'freelancer', 'professional', 'staff', 'alumni', 'guest', 'company')),
  add column if not exists experience jsonb not null default '[]'::jsonb,
  add column if not exists certifications jsonb not null default '[]'::jsonb,
  add column if not exists resume_url text,
  add column if not exists resume_text text,
  add column if not exists target_role text;

-- 2. Extend posts & comments
alter table public.posts
  add column if not exists post_type text not null default 'learning'
    check (post_type in ('text', 'image', 'project', 'achievement', 'learning', 'event', 'milestone')),
  add column if not exists skills_tags text[] not null default '{}';

alter table public.comments
  add column if not exists parent_comment_id uuid references public.comments(id) on delete cascade;

-- 3. User Follows / Connections
create table if not exists public.user_follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(follower_id, following_id),
  check (follower_id <> following_id)
);

-- 4. Stories & Community Highlights
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null default 'milestone'
    check (category in ('achievement', 'project', 'milestone', 'event', 'activity')),
  media_path text,
  accent_color text not null default '#6558E8',
  caption text not null,
  is_featured boolean not null default false,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

-- 5. Achievements & Activity Center
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null default 'project'
    check (category in ('certificate', 'hackathon', 'project', 'course', 'milestone', 'competition', 'community')),
  issuer text,
  achieved_date date not null default current_date,
  description text not null,
  badge_color text not null default '#6558E8',
  proof_url text,
  is_published_to_feed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Admin-Controlled Opportunities (Projects, Internships, Jobs)
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.company_profiles(id) on delete set null,
  title text not null,
  opportunity_type text not null default 'project'
    check (opportunity_type in ('project', 'internship', 'job')),
  description text not null,
  required_skills text[] not null default '{}',
  eligibility_criteria text not null default 'Verified practical skills and completed roadmap milestones',
  deadline date,
  is_published_to_learners boolean not null default false,
  status text not null default 'open'
    check (status in ('draft', 'open', 'closed', 'filled')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.opportunity_interests (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  statement text not null,
  portfolio_link text,
  status text not null default 'submitted'
    check (status in ('submitted', 'shortlisted', 'assigned', 'declined')),
  admin_notes text,
  created_at timestamptz not null default now(),
  unique(opportunity_id, user_id)
);

-- 7. Resume & Job Description Tailoring Analyses
create table if not exists public.resume_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_role text not null,
  resume_text text not null,
  job_description text not null,
  match_score integer not null check (match_score between 0 and 100),
  matched_skills text[] not null default '{}',
  missing_skills text[] not null default '{}',
  suggestions jsonb not null default '[]'::jsonb,
  rewritten_bullets jsonb not null default '[]'::jsonb,
  tailored_resume_md text not null default '',
  created_at timestamptz not null default now()
);

-- 8. Indexes
create index if not exists idx_profiles_username on public.profiles(username);
create index if not exists idx_profiles_member_type on public.profiles(member_type);
create index if not exists idx_user_follows_follower on public.user_follows(follower_id);
create index if not exists idx_user_follows_following on public.user_follows(following_id);
create index if not exists idx_stories_created on public.stories(created_at desc);
create index if not exists idx_achievements_user on public.achievements(user_id, achieved_date desc);
create index if not exists idx_opportunities_pub on public.opportunities(is_published_to_learners, status);
create index if not exists idx_opp_interests_user on public.opportunity_interests(user_id);
create index if not exists idx_resume_analyses_user on public.resume_analyses(user_id, created_at desc);

-- 9. Enable RLS
alter table public.user_follows enable row level security;
alter table public.stories enable row level security;
alter table public.achievements enable row level security;
alter table public.opportunities enable row level security;
alter table public.opportunity_interests enable row level security;
alter table public.resume_analyses enable row level security;

-- Follow policies (community networking; companies cannot browse private learner contact info)
create policy "user_follows_read" on public.user_follows
  for select using (auth.uid() is not null);
create policy "user_follows_manage_own" on public.user_follows
  for all using (follower_id = auth.uid()) with check (follower_id = auth.uid());

-- Stories policies
create policy "stories_read" on public.stories
  for select using (expires_at > now() or author_id = auth.uid() or public.is_admin());
create policy "stories_insert_own" on public.stories
  for insert with check (author_id = auth.uid());
create policy "stories_delete_own_or_admin" on public.stories
  for delete using (author_id = auth.uid() or public.is_admin());

-- Achievements policies
create policy "achievements_read" on public.achievements
  for select using (
    user_id = auth.uid()
    or public.is_admin()
    or (is_published_to_feed = true and public.current_user_role() <> 'company')
  );
create policy "achievements_manage_own" on public.achievements
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- Opportunities policies (strict admin control; confidential company identity never exposed unless admin enables)
create policy "opportunities_select" on public.opportunities
  for select using (
    public.is_admin()
    or (is_published_to_learners = true and status = 'open' and public.current_user_role() <> 'company')
    or (company_id is not null and public.is_company_member(company_id))
  );
create policy "opportunities_admin_manage" on public.opportunities
  for all using (public.is_admin()) with check (public.is_admin());

create policy "opportunity_interests_select" on public.opportunity_interests
  for select using (user_id = auth.uid() or public.is_admin());
create policy "opportunity_interests_insert_learner" on public.opportunity_interests
  for insert with check (user_id = auth.uid() and public.current_user_role() <> 'company');
create policy "opportunity_interests_admin_update" on public.opportunity_interests
  for update using (public.is_admin());

-- Resume analyses (strictly private per user)
create policy "resume_analyses_own" on public.resume_analyses
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
