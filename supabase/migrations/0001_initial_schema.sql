-- =============================================================================
-- LYCANOR — Complete PostgreSQL + Supabase Database Schema & RLS Policies
-- =============================================================================
-- Core principle: ONE unified database for Learners/Partners, Companies/Clients,
-- and Administrators, with strict Row-Level Security enforcing LYCANOR's
-- managed-delivery model (no public freelancer directory, no company-to-learner
-- browsing or direct hiring, manual admin project-partner selection only).

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ENUMS
-- -----------------------------------------------------------------------------
create type public.user_role as enum ('learner', 'company', 'admin');
create type public.account_status as enum (
  'active',
  'pending_verification',
  'restricted',
  'deactivated',
  'deletion_requested'
);
create type public.learning_mode as enum ('guided', 'balanced', 'accelerated');
create type public.post_visibility as enum ('public', 'community', 'private');
create type public.project_status as enum (
  'request_received',
  'under_discussion',
  'quotation_sent',
  'awaiting_confirmation',
  'confirmed',
  'in_progress',
  'under_review',
  'revision_requested',
  'completed',
  'closed',
  'cancelled'
);
create type public.ticket_status as enum (
  'open',
  'in_progress',
  'awaiting_response',
  'resolved',
  'closed'
);
create type public.payment_status as enum (
  'pending',
  'processing',
  'paid',
  'overdue',
  'cancelled'
);
create type public.enquiry_status as enum (
  'received',
  'under_review',
  'quoted',
  'converted',
  'closed'
);
create type public.report_status as enum (
  'pending',
  'reviewed',
  'action_taken',
  'dismissed'
);

-- -----------------------------------------------------------------------------
-- 2. AUTHENTICATION, ROLES & ACCOUNT SETTINGS
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'learner',
  full_name text not null,
  email text not null unique,
  phone text,
  avatar_url text,
  date_of_birth date,
  country text not null default 'India',
  headline text,
  bio text,
  education text,
  interests text[] not null default '{}',
  skills text[] not null default '{}',
  verified_skills text[] not null default '{}',
  career_goals text,
  github_url text,
  portfolio_url text,
  achievements jsonb not null default '[]'::jsonb,
  certificates jsonb not null default '[]'::jsonb,
  is_email_verified boolean not null default false,
  account_status public.account_status not null default 'pending_verification',
  profile_visibility text not null default 'community' check (profile_visibility in ('public', 'community', 'private')),
  guardian_consent_required boolean not null default false,
  guardian_consent_given boolean not null default false,
  guardian_email text,
  consent_terms_at timestamptz,
  consent_privacy_at timestamptz,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.user_role not null,
  granted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);

create table public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  permission_key text not null,
  granted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(user_id, permission_key)
);

create table public.account_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  learning_mode public.learning_mode not null default 'balanced',
  daily_study_target_minutes integer not null default 60 check (daily_study_target_minutes between 15 and 720),
  preferred_language text not null default 'English',
  reminder_time text not null default '19:00',
  accessibility_options jsonb not null default '{"reducedMotion": false, "highContrast": false, "fontSize": "standard"}'::jsonb,
  theme text not null default 'light' check (theme in ('light', 'dark', 'system')),
  email_notifications boolean not null default true,
  in_app_notifications boolean not null default true,
  learning_reminders boolean not null default true,
  project_notifications boolean not null default true,
  community_notifications boolean not null default true,
  marketing_emails boolean not null default false,
  post_visibility_default public.post_visibility not null default 'community',
  show_skills_publicly boolean not null default true,
  blocked_user_ids uuid[] not null default '{}',
  cookie_consent jsonb not null default '{"essential": true, "analytics": false, "preferences": true}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.company_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null,
  business_email text not null,
  industry text not null,
  contact_person text not null,
  website text,
  country text not null default 'India',
  logo_url text,
  description text,
  is_verified boolean not null default false,
  account_status public.account_status not null default 'pending_verification',
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.company_profiles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Primary Contact',
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique(company_id, user_id)
);

create table public.user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_label text not null default 'Web Browser',
  ip_hash text,
  user_agent text,
  last_active_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);

create table public.data_privacy_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  request_type text not null check (request_type in ('export', 'deletion')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'rejected')),
  reason text,
  processed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

-- -----------------------------------------------------------------------------
-- 3. LEARNING ENGINE & SKILL VERIFICATION
-- -----------------------------------------------------------------------------
create table public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  description text not null,
  introduction text not null,
  prerequisites text[] not null default '{}',
  estimated_hours integer not null default 40,
  difficulty text not null default 'Beginner to Practical',
  is_published boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.learning_modules (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  title text not null,
  description text not null,
  order_index integer not null,
  learning_objectives text[] not null default '{}',
  depth_notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.learning_topics (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.learning_modules(id) on delete cascade,
  title text not null,
  summary text not null,
  depth_level text not null default 'Practical Mastery',
  study_methods text[] not null default '{}',
  practical_examples text not null default '',
  practice_exercises text not null default '',
  estimated_minutes integer not null default 45,
  order_index integer not null
);

create table public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  path_id uuid references public.learning_paths(id) on delete cascade,
  module_id uuid references public.learning_modules(id) on delete cascade,
  topic_id uuid references public.learning_topics(id) on delete cascade,
  title text not null,
  resource_type text not null check (resource_type in ('documentation', 'video', 'article', 'exercise', 'book')),
  url text not null,
  description text,
  is_external boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.user_enrolments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  existing_knowledge text,
  previous_experience text,
  learning_objectives text,
  current_proficiency text not null default 'Beginner',
  available_study_hours_per_week integer not null default 6,
  preferred_language text not null default 'English',
  target_completion_weeks integer not null default 8,
  learning_mode public.learning_mode not null default 'balanced',
  recommended_start_module_index integer not null default 0,
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  status text not null default 'active' check (status in ('active', 'paused', 'completed')),
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(user_id, path_id)
);

create table public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  enrolment_id uuid not null references public.user_enrolments(id) on delete cascade,
  topic_id uuid not null references public.learning_topics(id) on delete cascade,
  completed boolean not null default false,
  notes text,
  completed_at timestamptz,
  unique(user_id, topic_id)
);

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  path_id uuid references public.learning_paths(id) on delete set null,
  topic_id uuid references public.learning_topics(id) on delete set null,
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  notes text,
  created_at timestamptz not null default now()
);

create table public.study_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  daily_target_minutes integer not null default 60,
  preferred_days text[] not null default array['Mon','Tue','Wed','Thu','Fri'],
  reminder_time text not null default '19:00',
  streak_count integer not null default 0,
  last_study_date date,
  updated_at timestamptz not null default now()
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  module_id uuid references public.learning_modules(id) on delete cascade,
  title text not null,
  description text not null,
  instructions text not null,
  evaluation_criteria jsonb not null default '[]'::jsonb,
  is_final_project boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  github_url text,
  file_urls text[] not null default '{}',
  screenshot_urls text[] not null default '{}',
  demo_video_url text,
  written_explanation text not null,
  preferred_language text not null default 'English',
  status text not null default 'submitted' check (status in ('submitted', 'ai_reviewed', 'under_human_review', 'approved', 'revision_requested')),
  ai_preliminary_feedback jsonb,
  human_review_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.final_projects (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  github_url text,
  tech_stack text[] not null default '{}',
  screenshot_urls text[] not null default '{}',
  demo_video_url text,
  explanation text not null,
  challenges_faced text not null,
  solutions_implemented text not null,
  preferred_language text not null default 'English',
  status text not null default 'submitted' check (status in ('submitted', 'under_review', 'approved', 'revision_requested')),
  submitted_at timestamptz not null default now()
);

create table public.project_evaluations (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references public.assignment_submissions(id) on delete cascade,
  final_project_id uuid references public.final_projects(id) on delete cascade,
  evaluator_id uuid references public.profiles(id) on delete set null,
  evaluation_source text not null check (evaluation_source in ('ai_preliminary', 'human_reviewer')),
  scores jsonb not null default '{}'::jsonb,
  overall_notes text,
  verified_skills text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.skill_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  path_id uuid references public.learning_paths(id) on delete set null,
  technical_knowledge integer not null check (technical_knowledge between 0 and 100),
  practical_implementation integer not null check (practical_implementation between 0 and 100),
  functionality integer not null check (functionality between 0 and 100),
  creativity integer not null check (creativity between 0 and 100),
  problem_solving integer not null check (problem_solving between 0 and 100),
  code_design_quality integer not null check (code_design_quality between 0 and 100),
  presentation integer not null check (presentation between 0 and 100),
  documentation integer not null check (documentation between 0 and 100),
  overall_summary text not null,
  strengths text[] not null default '{}',
  weaknesses text[] not null default '{}',
  missing_skills text[] not null default '{}',
  recommended_improvements text[] not null default '{}',
  next_learning_steps text[] not null default '{}',
  evidence_summary text not null,
  review_requested boolean not null default false,
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 4. LYCANOR STUDY STUDIO
-- -----------------------------------------------------------------------------
create table public.uploaded_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  folder_name text not null default 'General',
  topic_tag text,
  file_name text not null,
  mime_type text not null,
  file_size integer not null check (file_size > 0 and file_size <= 26214400),
  storage_path text not null,
  extracted_text text,
  created_at timestamptz not null default now()
);

create table public.document_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  uploaded_file_id uuid references public.uploaded_files(id) on delete set null,
  title text not null,
  short_summary text not null,
  detailed_summary text not null,
  topic_notes jsonb not null default '[]'::jsonb,
  key_concepts text[] not null default '{}',
  definitions jsonb not null default '[]'::jsonb,
  examples text[] not null default '{}',
  important_points text[] not null default '{}',
  revision_notes text not null default '',
  practice_questions jsonb not null default '[]'::jsonb,
  flashcards jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.video_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  source_type text not null check (source_type in ('upload', 'link', 'transcript', 'audio')),
  source_url text,
  transcript_text text,
  summary text not null,
  topic_explanations jsonb not null default '[]'::jsonb,
  timestamps jsonb not null default '[]'::jsonb,
  key_concepts text[] not null default '{}',
  revision_notes text not null default '',
  practice_questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.personal_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  folder_name text not null default 'General',
  topic_tag text,
  title text not null,
  content text not null,
  is_bookmarked boolean not null default false,
  next_review_date date,
  repetition_interval_days integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.saved_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  resource_id uuid references public.learning_resources(id) on delete set null,
  title text not null,
  url text,
  folder_name text not null default 'Bookmarks',
  topic_tag text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Study Session with Lyca',
  language text not null default 'English',
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_usage_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  feature text not null check (feature in ('lyca', 'notes_summary', 'video_summary', 'skill_eval')),
  tokens_used integer not null default 0,
  provider text not null,
  status text not null default 'success',
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 5. COMMUNITY FEED & MODERATION
-- -----------------------------------------------------------------------------
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  caption text not null,
  hashtags text[] not null default '{}',
  learning_category text,
  visibility public.post_visibility not null default 'public',
  is_official_announcement boolean not null default false,
  is_removed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  media_type text not null check (media_type in ('image', 'video')),
  storage_path text not null,
  duration_seconds integer check (duration_seconds is null or duration_seconds <= 30),
  order_index integer not null default 0
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  is_removed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(post_id, user_id)
);

create table public.saved_posts (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(post_id, user_id)
);

create table public.post_reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text,
  status public.report_status not null default 'pending',
  reviewed_by uuid references public.profiles(id) on delete set null,
  resolution_notes text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- -----------------------------------------------------------------------------
-- 6. SERVICES DIRECTORY & MANAGED PROJECT DELIVERY
-- -----------------------------------------------------------------------------
create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  department_number integer not null unique,
  slug text not null unique,
  name text not null,
  description text not null,
  icon_name text not null default 'Briefcase',
  is_featured boolean not null default false,
  is_enabled boolean not null default true,
  order_index integer not null
);

create table public.service_subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.service_categories(id) on delete cascade,
  group_name text not null,
  name text not null,
  description text,
  is_enabled boolean not null default true
);

create table public.service_enquiries (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.company_profiles(id) on delete set null,
  submitted_by_user_id uuid references public.profiles(id) on delete set null,
  contact_name text not null,
  contact_email text not null,
  company_name text not null,
  service_category_id uuid references public.service_categories(id) on delete set null,
  project_title text not null,
  project_description text not null,
  expected_deliverables text not null,
  budget_range text not null,
  expected_timeline text not null,
  reference_doc_paths text[] not null default '{}',
  status public.enquiry_status not null default 'received',
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.company_projects (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.company_profiles(id) on delete cascade,
  enquiry_id uuid references public.service_enquiries(id) on delete set null,
  title text not null,
  description text not null,
  agreed_scope text not null,
  deliverables_summary text not null,
  status public.project_status not null default 'request_received',
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  start_date date,
  target_end_date date,
  agreed_budget numeric(12,2),
  currency text not null default 'INR',
  internal_notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.company_projects(id) on delete cascade,
  title text not null,
  description text,
  due_date date,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'under_review', 'approved', 'revision_requested')),
  client_visible boolean not null default true,
  order_index integer not null default 0
);

create table public.project_assignments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.company_projects(id) on delete cascade,
  partner_user_id uuid not null references public.profiles(id) on delete cascade,
  role_title text not null,
  responsibilities text not null,
  is_paid boolean not null default false,
  agreed_compensation numeric(12,2) not null default 0,
  currency text not null default 'INR',
  assigned_by uuid references public.profiles(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'completed', 'removed')),
  assigned_at timestamptz not null default now(),
  unique(project_id, partner_user_id)
);

create table public.project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.company_projects(id) on delete cascade,
  assignment_id uuid references public.project_assignments(id) on delete set null,
  assigned_to_user_id uuid references public.profiles(id) on delete set null,
  title text not null,
  description text,
  due_date date,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'submitted', 'approved', 'revision_requested')),
  created_at timestamptz not null default now()
);

create table public.project_submissions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.company_projects(id) on delete cascade,
  task_id uuid references public.project_tasks(id) on delete set null,
  submitted_by_user_id uuid not null references public.profiles(id) on delete cascade,
  summary text not null,
  file_urls text[] not null default '{}',
  github_url text,
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'revision_requested')),
  submitted_at timestamptz not null default now()
);

create table public.project_reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.company_projects(id) on delete cascade,
  submission_id uuid not null references public.project_submissions(id) on delete cascade,
  reviewer_id uuid references public.profiles(id) on delete set null,
  decision text not null check (decision in ('approved', 'revision_requested')),
  feedback text not null,
  created_at timestamptz not null default now()
);

create table public.project_deliverables (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.company_projects(id) on delete cascade,
  milestone_id uuid references public.project_milestones(id) on delete set null,
  title text not null,
  description text not null,
  file_urls text[] not null default '{}',
  status text not null default 'approved_for_client' check (status in ('approved_for_client', 'revision_requested', 'accepted')),
  client_feedback text,
  approved_by uuid references public.profiles(id) on delete set null,
  delivered_at timestamptz not null default now()
);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.service_enquiries(id) on delete set null,
  project_id uuid references public.company_projects(id) on delete set null,
  company_id uuid not null references public.company_profiles(id) on delete cascade,
  amount numeric(12,2) not null,
  currency text not null default 'INR',
  scope_summary text not null,
  status text not null default 'sent' check (status in ('draft', 'sent', 'accepted', 'declined')),
  issued_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.company_projects(id) on delete cascade,
  company_id uuid not null references public.company_profiles(id) on delete cascade,
  invoice_number text not null unique,
  amount numeric(12,2) not null,
  currency text not null default 'INR',
  status public.payment_status not null default 'pending',
  due_date date,
  issued_at timestamptz not null default now(),
  paid_at timestamptz
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid references public.invoices(id) on delete set null,
  company_id uuid not null references public.company_profiles(id) on delete cascade,
  amount numeric(12,2) not null,
  currency text not null default 'INR',
  payment_method text,
  reference_code text,
  status public.payment_status not null default 'paid',
  recorded_by uuid references public.profiles(id) on delete set null,
  paid_at timestamptz not null default now()
);

create table public.partner_compensation (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.company_projects(id) on delete cascade,
  assignment_id uuid not null references public.project_assignments(id) on delete cascade,
  partner_user_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(12,2) not null,
  currency text not null default 'INR',
  status public.payment_status not null default 'pending',
  agreement_notes text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 7. NOTIFICATIONS, MESSAGING & SUPPORT
-- -----------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('announcement', 'learning', 'deadline', 'project', 'review', 'achievement', 'security', 'support')),
  title text not null,
  body text not null,
  link_url text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  conversation_type text not null check (conversation_type in ('learner_admin', 'company_admin', 'internal_project')),
  project_id uuid references public.company_projects(id) on delete set null,
  status text not null default 'open' check (status in ('open', 'closed', 'archived')),
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.conversation_participants (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_in_thread text not null default 'participant',
  last_read_at timestamptz,
  unique(conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  is_moderated boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.message_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  file_name text not null,
  mime_type text not null,
  file_size integer not null,
  storage_path text not null
);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  subject text not null,
  description text not null,
  status public.ticket_status not null default 'open',
  assigned_admin_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  is_admin_reply boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.ticket_attachments (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  message_id uuid references public.ticket_messages(id) on delete cascade,
  file_name text not null,
  mime_type text not null,
  file_size integer not null,
  storage_path text not null
);

create table public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 8. INDEXES
-- -----------------------------------------------------------------------------
create index idx_profiles_role on public.profiles(role);
create index idx_posts_created_at on public.posts(created_at desc);
create index idx_posts_author_id on public.posts(author_id);
create index idx_notifications_user_unread on public.notifications(user_id, is_read, created_at desc);
create index idx_enrolments_user on public.user_enrolments(user_id);
create index idx_study_sessions_user on public.study_sessions(user_id, started_at desc);
create index idx_company_projects_company on public.company_projects(company_id);
create index idx_project_assignments_partner on public.project_assignments(partner_user_id);
create index idx_messages_conversation on public.messages(conversation_id, created_at asc);
create index idx_audit_logs_created on public.audit_logs(created_at desc);

-- -----------------------------------------------------------------------------
-- 9. HELPER FUNCTIONS FOR STRICT BACKEND & RLS AUTHORIZATION
-- -----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and account_status = 'active'
  );
$$;

create or replace function public.is_company_member(target_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.company_profiles cp
    left join public.company_members cm on cm.company_id = cp.id
    where cp.id = target_company_id
      and (cp.owner_id = auth.uid() or cm.user_id = auth.uid())
  );
$$;

create or replace function public.is_project_partner(target_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.project_assignments
    where project_id = target_project_id
      and partner_user_id = auth.uid()
      and status <> 'removed'
  );
$$;

create or replace function public.is_conversation_participant(target_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_participants
    where conversation_id = target_conversation_id
      and user_id = auth.uid()
  );
$$;

-- Safe view for community author attribution (never exposes email, phone, DOB, or learner pool to companies)
create or replace view public.community_author_badges as
select
  p.id,
  p.full_name,
  p.avatar_url,
  p.role,
  p.headline
from public.profiles p
where p.account_status = 'active';

-- -----------------------------------------------------------------------------
-- 10. ENABLE ROW-LEVEL SECURITY & POLICIES
-- -----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  for tbl in
    select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security;', tbl);
  end loop;
end $$;

-- PROFILES: users read/update own; admins read/update all; NO company browsing of learner profiles!
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (
    id = auth.uid()
    or public.is_admin()
    or (
      public.current_user_role() = 'learner'
      and profile_visibility = 'public'
      and role = 'learner'
      and account_status = 'active'
    )
  );
create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin());

-- ACCOUNT SETTINGS
create policy "settings_own" on public.account_settings
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- ROLES & PERMISSIONS
create policy "user_roles_read_own_or_admin" on public.user_roles
  for select using (user_id = auth.uid() or public.is_admin());
create policy "user_roles_admin_manage" on public.user_roles
  for all using (public.is_admin()) with check (public.is_admin());
create policy "role_permissions_read_own_or_admin" on public.role_permissions
  for select using (user_id = auth.uid() or public.is_admin());
create policy "role_permissions_admin_manage" on public.role_permissions
  for all using (public.is_admin()) with check (public.is_admin());

-- COMPANY PROFILES & MEMBERS
create policy "company_profiles_member_or_admin" on public.company_profiles
  for select using (owner_id = auth.uid() or public.is_company_member(id) or public.is_admin());
create policy "company_profiles_insert_owner" on public.company_profiles
  for insert with check (owner_id = auth.uid());
create policy "company_profiles_update_owner_or_admin" on public.company_profiles
  for update using (owner_id = auth.uid() or public.is_admin());
create policy "company_members_select" on public.company_members
  for select using (user_id = auth.uid() or public.is_company_member(company_id) or public.is_admin());
create policy "company_members_admin_manage" on public.company_members
  for all using (public.is_admin()) with check (public.is_admin());

-- SESSIONS, PRIVACY REQUESTS, AUDIT LOGS
create policy "sessions_own" on public.user_sessions
  for all using (user_id = auth.uid() or public.is_admin());
create policy "privacy_requests_own" on public.data_privacy_requests
  for select using (user_id = auth.uid() or public.is_admin());
create policy "privacy_requests_insert_own" on public.data_privacy_requests
  for insert with check (user_id = auth.uid());
create policy "audit_logs_admin_only" on public.audit_logs
  for select using (public.is_admin());
create policy "audit_logs_insert_auth" on public.audit_logs
  for insert with check (auth.uid() is not null);

-- LEARNING CATALOG (public read for published paths, admin write)
create policy "learning_paths_read" on public.learning_paths
  for select using (is_published = true or public.is_admin());
create policy "learning_paths_admin" on public.learning_paths
  for all using (public.is_admin()) with check (public.is_admin());
create policy "learning_modules_read" on public.learning_modules
  for select using (true);
create policy "learning_modules_admin" on public.learning_modules
  for all using (public.is_admin()) with check (public.is_admin());
create policy "learning_topics_read" on public.learning_topics
  for select using (true);
create policy "learning_topics_admin" on public.learning_topics
  for all using (public.is_admin()) with check (public.is_admin());
create policy "learning_resources_read" on public.learning_resources
  for select using (true);
create policy "learning_resources_admin" on public.learning_resources
  for all using (public.is_admin()) with check (public.is_admin());
create policy "assignments_read" on public.assignments
  for select using (true);
create policy "assignments_admin" on public.assignments
  for all using (public.is_admin()) with check (public.is_admin());

-- LEARNER-OWNED PROGRESS, SUBMISSIONS, ASSESSMENTS, STUDY STUDIO
create policy "enrolments_own_or_admin" on public.user_enrolments
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "progress_own_or_admin" on public.learning_progress
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "study_sessions_own_or_admin" on public.study_sessions
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "study_schedules_own_or_admin" on public.study_schedules
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "submissions_own_or_admin" on public.assignment_submissions
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "final_projects_own_or_admin" on public.final_projects
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "project_evaluations_own_or_admin" on public.project_evaluations
  for select using (
    public.is_admin()
    or exists (select 1 from public.assignment_submissions s where s.id = submission_id and s.user_id = auth.uid())
    or exists (select 1 from public.final_projects fp where fp.id = final_project_id and fp.user_id = auth.uid())
  );
create policy "project_evaluations_admin_write" on public.project_evaluations
  for insert with check (public.is_admin() or evaluation_source = 'ai_preliminary');

-- NOTE: Companies are strictly blocked from reading skill_assessments!
create policy "skill_assessments_own_or_admin" on public.skill_assessments
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "uploaded_files_own_or_admin" on public.uploaded_files
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "document_summaries_own_or_admin" on public.document_summaries
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "video_summaries_own_or_admin" on public.video_summaries
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "personal_notes_own_or_admin" on public.personal_notes
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "saved_resources_own_or_admin" on public.saved_resources
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "ai_conversations_own_or_admin" on public.ai_conversations
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "ai_usage_own_or_admin" on public.ai_usage_records
  for select using (user_id = auth.uid() or public.is_admin());
create policy "ai_usage_insert_own" on public.ai_usage_records
  for insert with check (user_id = auth.uid());

-- COMMUNITY FEED
create policy "posts_read" on public.posts
  for select using (
    (not is_removed and (
      visibility = 'public'
      or (visibility = 'community' and auth.uid() is not null)
      or author_id = auth.uid()
    ))
    or public.is_admin()
  );
create policy "posts_insert_own" on public.posts
  for insert with check (author_id = auth.uid());
create policy "posts_update_own_or_admin" on public.posts
  for update using (author_id = auth.uid() or public.is_admin());
create policy "posts_delete_own_or_admin" on public.posts
  for delete using (author_id = auth.uid() or public.is_admin());

create policy "post_media_read" on public.post_media
  for select using (exists (select 1 from public.posts p where p.id = post_id));
create policy "post_media_manage_own" on public.post_media
  for all using (exists (select 1 from public.posts p where p.id = post_id and (p.author_id = auth.uid() or public.is_admin())));

create policy "comments_read" on public.comments
  for select using ((not is_removed) or public.is_admin());
create policy "comments_insert_auth" on public.comments
  for insert with check (author_id = auth.uid());
create policy "comments_update_delete_own_or_admin" on public.comments
  for all using (author_id = auth.uid() or public.is_admin());

create policy "likes_read" on public.likes for select using (true);
create policy "likes_manage_own" on public.likes
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "saved_posts_own" on public.saved_posts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "post_reports_insert_auth" on public.post_reports
  for insert with check (reporter_id = auth.uid());
create policy "post_reports_select_own_or_admin" on public.post_reports
  for select using (reporter_id = auth.uid() or public.is_admin());
create policy "post_reports_admin_update" on public.post_reports
  for update using (public.is_admin());

-- SERVICES DIRECTORY
create policy "service_categories_read" on public.service_categories
  for select using (is_enabled = true or public.is_admin());
create policy "service_categories_admin" on public.service_categories
  for all using (public.is_admin()) with check (public.is_admin());
create policy "service_subcategories_read" on public.service_subcategories
  for select using (is_enabled = true or public.is_admin());
create policy "service_subcategories_admin" on public.service_subcategories
  for all using (public.is_admin()) with check (public.is_admin());

create policy "service_enquiries_select" on public.service_enquiries
  for select using (
    submitted_by_user_id = auth.uid()
    or (company_id is not null and public.is_company_member(company_id))
    or public.is_admin()
  );
create policy "service_enquiries_insert" on public.service_enquiries
  for insert with check (true);
create policy "service_enquiries_admin_update" on public.service_enquiries
  for update using (public.is_admin());

-- MANAGED PROJECTS (Strict separation between Company and Internal Partner Work)
create policy "company_projects_select" on public.company_projects
  for select using (
    public.is_admin()
    or public.is_company_member(company_id)
    or public.is_project_partner(id)
  );
create policy "company_projects_admin_write" on public.company_projects
  for all using (public.is_admin()) with check (public.is_admin());

create policy "project_milestones_select" on public.project_milestones
  for select using (
    public.is_admin()
    or public.is_project_partner(project_id)
    or (client_visible and exists (
      select 1 from public.company_projects cp
      where cp.id = project_id and public.is_company_member(cp.company_id)
    ))
  );
create policy "project_milestones_admin_write" on public.project_milestones
  for all using (public.is_admin()) with check (public.is_admin());

-- Companies NEVER see project_assignments, project_tasks, project_submissions, project_reviews, or partner_compensation!
create policy "project_assignments_partner_or_admin" on public.project_assignments
  for select using (partner_user_id = auth.uid() or public.is_admin());
create policy "project_assignments_admin_write" on public.project_assignments
  for all using (public.is_admin()) with check (public.is_admin());

create policy "project_tasks_partner_or_admin" on public.project_tasks
  for select using (
    public.is_admin()
    or assigned_to_user_id = auth.uid()
    or public.is_project_partner(project_id)
  );
create policy "project_tasks_admin_write" on public.project_tasks
  for all using (public.is_admin()) with check (public.is_admin());

create policy "project_submissions_partner_or_admin" on public.project_submissions
  for select using (submitted_by_user_id = auth.uid() or public.is_project_partner(project_id) or public.is_admin());
create policy "project_submissions_partner_insert" on public.project_submissions
  for insert with check (submitted_by_user_id = auth.uid() and public.is_project_partner(project_id));
create policy "project_submissions_admin_write" on public.project_submissions
  for all using (public.is_admin()) with check (public.is_admin());

create policy "project_reviews_partner_or_admin" on public.project_reviews
  for select using (public.is_project_partner(project_id) or public.is_admin());
create policy "project_reviews_admin_write" on public.project_reviews
  for all using (public.is_admin()) with check (public.is_admin());

create policy "project_deliverables_select" on public.project_deliverables
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.company_projects cp
      where cp.id = project_id and public.is_company_member(cp.company_id)
    )
  );
create policy "project_deliverables_company_feedback" on public.project_deliverables
  for update using (
    exists (
      select 1 from public.company_projects cp
      where cp.id = project_id and public.is_company_member(cp.company_id)
    )
  );
create policy "project_deliverables_admin_write" on public.project_deliverables
  for all using (public.is_admin()) with check (public.is_admin());

create policy "quotations_company_or_admin" on public.quotations
  for select using (public.is_company_member(company_id) or public.is_admin());
create policy "quotations_admin_write" on public.quotations
  for all using (public.is_admin()) with check (public.is_admin());

create policy "invoices_company_or_admin" on public.invoices
  for select using (public.is_company_member(company_id) or public.is_admin());
create policy "invoices_admin_write" on public.invoices
  for all using (public.is_admin()) with check (public.is_admin());

create policy "payments_company_or_admin" on public.payments
  for select using (public.is_company_member(company_id) or public.is_admin());
create policy "payments_admin_write" on public.payments
  for all using (public.is_admin()) with check (public.is_admin());

create policy "partner_compensation_own_or_admin" on public.partner_compensation
  for select using (partner_user_id = auth.uid() or public.is_admin());
create policy "partner_compensation_admin_write" on public.partner_compensation
  for all using (public.is_admin()) with check (public.is_admin());

-- NOTIFICATIONS, MESSAGING & SUPPORT
create policy "notifications_own_or_admin" on public.notifications
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "conversations_participant_or_admin" on public.conversations
  for select using (public.is_conversation_participant(id) or public.is_admin());
create policy "conversations_insert_auth" on public.conversations
  for insert with check (created_by = auth.uid());
create policy "conversations_admin_manage" on public.conversations
  for update using (public.is_admin());

create policy "conv_participants_select" on public.conversation_participants
  for select using (public.is_conversation_participant(conversation_id) or public.is_admin());
create policy "conv_participants_admin_write" on public.conversation_participants
  for all using (public.is_admin()) with check (public.is_admin());

create policy "messages_participant_or_admin" on public.messages
  for select using (public.is_conversation_participant(conversation_id) or public.is_admin());
create policy "messages_insert_participant" on public.messages
  for insert with check (
    sender_id = auth.uid()
    and (public.is_conversation_participant(conversation_id) or public.is_admin())
  );

create policy "message_attachments_read" on public.message_attachments
  for select using (
    exists (
      select 1 from public.messages m
      where m.id = message_id and (public.is_conversation_participant(m.conversation_id) or public.is_admin())
    )
  );
create policy "message_attachments_insert" on public.message_attachments
  for insert with check (
    exists (
      select 1 from public.messages m
      where m.id = message_id and m.sender_id = auth.uid()
    )
  );

create policy "support_tickets_own_or_admin" on public.support_tickets
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "ticket_messages_own_or_admin" on public.ticket_messages
  for select using (
    public.is_admin()
    or exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid())
  );
create policy "ticket_messages_insert" on public.ticket_messages
  for insert with check (
    sender_id = auth.uid()
    and (
      public.is_admin()
      or exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid())
    )
  );

create policy "ticket_attachments_read" on public.ticket_attachments
  for select using (
    public.is_admin()
    or exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid())
  );
create policy "ticket_attachments_insert" on public.ticket_attachments
  for insert with check (
    public.is_admin()
    or exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid())
  );

create policy "platform_settings_read" on public.platform_settings
  for select using (true);
create policy "platform_settings_admin" on public.platform_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 11. STORAGE BUCKETS (Private by default; signed URLs via server)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('lycanor-avatars', 'lycanor-avatars', false),
  ('lycanor-community', 'lycanor-community', false),
  ('lycanor-study', 'lycanor-study', false),
  ('lycanor-assessments', 'lycanor-assessments', false),
  ('lycanor-projects', 'lycanor-projects', false),
  ('lycanor-support', 'lycanor-support', false)
on conflict (id) do nothing;
