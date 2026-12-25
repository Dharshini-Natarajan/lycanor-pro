# LYCANOR

**Free Learning. Real Skills. Real Opportunities.**

LYCANOR is a unified full-stack skill-development, AI-assisted Study Studio, community showcase, and managed technology project-delivery platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL, Auth, Storage)**, and configurable server-side AI integration.

## Operating Model

- **One Unified Website:** Individual Learners/Project Partners, Companies/Clients, and Administrators sign into the same application with strict backend role & Row-Level Security (RLS) isolation.
- **No Automated Hiring / No Public Freelancer Marketplace:** Companies submit service enquiries to LYCANOR. Administrators manually review enquiries, scope projects, select suitable project partners internally based on verified skills, manage execution, and deliver quality-assured outputs.
- **Strict Privacy Isolation:** Companies cannot browse private learner profiles, contact details, internal skill evaluations, or internal task assignments.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.local.example` to `.env.local` and fill in your credentials:
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only)
   - `AI_PROVIDER` (`gemini` | `openai` | `openai-compatible`), `AI_API_KEY`, `AI_MODEL`

3. **Provision Supabase Database & Private Storage:**
   Run the SQL migrations in order in your Supabase SQL Editor:
   - `supabase/migrations/0001_initial_schema.sql` (all relational tables, enums, indexes, helper functions, RLS policies, and private storage buckets)
   - `supabase/migrations/0002_seed_data.sql` (all 15 service departments, 200+ subservices, and 24 structured learning pathways)
   - `supabase/migrations/0003_storage_policies.sql` (private per-user storage RLS policies)
   - `supabase/migrations/0004_social_ecosystem_redesign.sql` (stories, achievements, follow graph, admin-controlled opportunities, resume analyses, and enhanced member profiles)
   - `supabase/migrations/0005_core_features_upgrade.sql` (messaging resolved/read tracking, topic-wise custom roadmaps, evidence-based skill-gap analysis tables, earned badges, verifiable certificates, and schema grants)

4. **Configure Auth & Create an Initial Administrator Account:**
   - In Supabase Dashboard > Authentication > URL Configuration, add `<NEXT_PUBLIC_APP_URL>/auth/callback` to Redirect URLs (required for email confirmation, password reset, and optional Google OAuth under Authentication > Providers).
   - Register an account, verify email, and promote the user in Supabase SQL Editor:
     ```sql
     update public.profiles set role = 'admin', account_status = 'active' where email = 'dharanipvt01@gmail.com';
     ```

5. **Run Development Server & Verification:**
   ```bash
   npm run dev
   npm test
   npm run lint
   npm run build
   # On Windows if Turbopack hits sandbox/loopback constraints:
   npx next build --webpack
   ```
