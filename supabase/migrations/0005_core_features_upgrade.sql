-- =============================================================================
-- LYCANOR — Migration 0005: Messaging, Topic Roadmaps, Evidence-Based Skill Gap,
-- Earned Badges & Verifiable PDF Certificates
-- =============================================================================
-- Non-destructive & idempotent migration extending existing Supabase tables.

-- -----------------------------------------------------------------------------
-- 1. MESSAGING SYSTEM UPGRADES (Resolved status, categories, read tracking)
-- -----------------------------------------------------------------------------
do $$
declare
  c_name text;
begin
  select conname into c_name
  from pg_constraint
  where conrelid = 'public.conversations'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) like '%status%';

  if c_name is not null then
    execute format('alter table public.conversations drop constraint %I', c_name);
  end if;
end $$;

alter table public.conversations
  drop constraint if exists conversations_status_check;

alter table public.conversations
  add constraint conversations_status_check
  check (status in ('open', 'resolved', 'closed', 'archived'));

alter table public.conversations
  add column if not exists topic_category text not null default 'general',
  add column if not exists resolved_at timestamptz,
  add column if not exists resolved_by uuid references public.profiles(id) on delete set null;

drop policy if exists "conv_participants_update_own" on public.conversation_participants;
create policy "conv_participants_update_own" on public.conversation_participants
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "conv_participants_insert_creator" on public.conversation_participants;
create policy "conv_participants_insert_creator" on public.conversation_participants
  for insert with check (
    user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.created_by = auth.uid()
    )
  );

-- Safely add messages and conversations to Supabase Realtime publication if available
do $$
begin
  execute 'alter publication supabase_realtime add table public.messages';
exception when others then null;
end $$;

do $$
begin
  execute 'alter publication supabase_realtime add table public.conversations';
exception when others then null;
end $$;

-- -----------------------------------------------------------------------------
-- 2. TOPIC-WISE LEARNING ROADMAP UPGRADES
-- -----------------------------------------------------------------------------
alter table public.learning_topics
  add column if not exists level_name text,
  add column if not exists subtopics text[] not null default '{}',
  add column if not exists youtube_links jsonb not null default '[]'::jsonb,
  add column if not exists mini_project_suggestion text;

create table if not exists public.custom_learning_roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  career_goal text not null,
  slug text not null,
  title text not null,
  overview text not null,
  proficiency_level text not null default 'Beginner',
  estimated_hours integer not null default 60,
  learning_mode public.learning_mode not null default 'balanced',
  levels jsonb not null default '[]'::jsonb,
  completed_topic_keys text[] not null default '{}',
  last_topic_key text,
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  generation_source text not null default 'ai_validated' check (generation_source in ('ai_validated', 'curated')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_custom_roadmaps_user on public.custom_learning_roadmaps(user_id, updated_at desc);

alter table public.custom_learning_roadmaps enable row level security;

drop policy if exists "custom_roadmaps_own_or_admin" on public.custom_learning_roadmaps;
create policy "custom_roadmaps_own_or_admin" on public.custom_learning_roadmaps
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- -----------------------------------------------------------------------------
-- 3. EVIDENCE-DRIVEN PROJECT EVALUATION & CAREER SKILL-GAP ANALYSIS
-- -----------------------------------------------------------------------------
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_role text not null,
  roadmap_slug text,
  title text not null,
  description text not null,
  objectives text not null default '',
  technologies text[] not null default '{}',
  github_url text,
  live_url text,
  documentation_text text not null default '',
  contribution_explanation text not null default '',
  uploaded_files jsonb not null default '[]'::jsonb,
  repo_inspection jsonb not null default '{}'::jsonb,
  live_url_check jsonb not null default '{}'::jsonb,
  ai_evaluation jsonb,
  evaluation_status text not null default 'pending'
    check (evaluation_status in ('pending', 'evaluated', 'insufficient_evidence', 'failed')),
  ai_provider text,
  ai_model text,
  evaluation_error text,
  evaluated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.career_skill_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_role text not null,
  roadmap_slug text not null,
  readiness_score integer check (readiness_score between 0 and 100),
  sufficient_evidence boolean not null default false,
  projects_analyzed_ids uuid[] not null default '{}',
  skill_breakdown jsonb not null default '[]'::jsonb,
  overall_summary text not null,
  methodology_note text not null,
  evidence_warnings text[] not null default '{}',
  recommendations jsonb not null default '[]'::jsonb,
  review_requested boolean not null default false,
  reviewed_by uuid references public.profiles(id) on delete set null,
  review_notes text,
  ai_provider text,
  created_at timestamptz not null default now()
);

create index if not exists idx_portfolio_projects_user on public.portfolio_projects(user_id, created_at desc);
create index if not exists idx_career_skill_assessments_user on public.career_skill_assessments(user_id, target_role, created_at desc);

alter table public.portfolio_projects enable row level security;
alter table public.career_skill_assessments enable row level security;

-- Companies are strictly blocked from browsing learner portfolio evaluations or skill gaps
drop policy if exists "portfolio_projects_own_or_admin" on public.portfolio_projects;
create policy "portfolio_projects_own_or_admin" on public.portfolio_projects
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "career_skill_assessments_own_or_admin" on public.career_skill_assessments;
create policy "career_skill_assessments_own_or_admin" on public.career_skill_assessments
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. AUTOMATIC ACHIEVEMENT BADGES & VERIFIABLE CERTIFICATES
-- -----------------------------------------------------------------------------
create table if not exists public.earned_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_key text not null,
  title text not null,
  category text not null check (category in ('learning', 'project', 'platform')),
  description text not null,
  requirement_label text not null,
  badge_color text not null default '#09090B',
  metadata jsonb not null default '{}'::jsonb,
  awarded_at timestamptz not null default now(),
  unique(user_id, badge_key)
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  recipient_name text not null,
  title text not null,
  achievement_type text not null check (
    achievement_type in (
      'roadmap_completion',
      'custom_roadmap_completion',
      'capstone_approved',
      'verified_skill_demonstration'
    )
  ),
  description text not null,
  reference_id text,
  issued_by_name text not null default 'LYCANOR Administration',
  approved_by uuid references public.profiles(id) on delete set null,
  verification_status text not null default 'valid' check (verification_status in ('valid', 'revoked')),
  metadata jsonb not null default '{}'::jsonb,
  issued_at timestamptz not null default now(),
  unique(user_id, achievement_type, reference_id)
);

create index if not exists idx_earned_badges_user on public.earned_badges(user_id, awarded_at desc);
create index if not exists idx_certificates_user on public.certificates(user_id, issued_at desc);
create index if not exists idx_certificates_code on public.certificates(certificate_code);

alter table public.earned_badges enable row level security;
alter table public.certificates enable row level security;

drop policy if exists "earned_badges_read" on public.earned_badges;
create policy "earned_badges_read" on public.earned_badges
  for select using (
    user_id = auth.uid()
    or public.is_admin()
    or public.current_user_role() <> 'company'
  );

drop policy if exists "earned_badges_own_or_admin" on public.earned_badges;
create policy "earned_badges_own_or_admin" on public.earned_badges
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "certificates_own_or_admin" on public.certificates;
create policy "certificates_own_or_admin" on public.certificates
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- Verification uses server-side query on non-sensitive fields via /api/certificates/verify

-- -----------------------------------------------------------------------------
-- 5. POSTGREST / SUPABASE ROLE PRIVILEGES (ensures service_role & authenticated
--    API requests do not hit 42501 permission denied while RLS enforces isolation)
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all routines in schema public to service_role;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant select on
  public.service_categories,
  public.learning_paths,
  public.learning_modules,
  public.learning_topics
to anon;
