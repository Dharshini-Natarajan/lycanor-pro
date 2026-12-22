import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';

export type UserRole = 'learner' | 'company' | 'admin';

export interface UserProfile {
  id: string;
  role: UserRole;
  full_name: string;
  username?: string | null;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  cover_url?: string | null;
  member_type?: string;
  date_of_birth: string | null;
  country: string;
  headline: string | null;
  bio: string | null;
  education: string | null;
  interests: string[];
  skills: string[];
  verified_skills: string[];
  career_goals: string | null;
  target_role?: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  experience?: { title: string; org: string; period: string; summary?: string }[];
  certifications?: { name: string; issuer: string; date?: string; url?: string }[];
  resume_url?: string | null;
  resume_text?: string | null;
  is_email_verified: boolean;
  account_status: string;
  profile_visibility: 'public' | 'community' | 'private';
  guardian_consent_required: boolean;
  guardian_consent_given: boolean;
  created_at: string;
}

export interface CompanyProfile {
  id: string;
  owner_id: string;
  company_name: string;
  business_email: string;
  industry: string;
  contact_person: string;
  website: string | null;
  country: string;
  logo_url: string | null;
  description: string | null;
  is_verified: boolean;
  account_status: string;
}

export interface AuthContext {
  configured: boolean;
  authenticated: boolean;
  emailVerified: boolean;
  userId: string | null;
  email: string | null;
  role: UserRole | null;
  permissions: string[];
  profile: UserProfile | null;
  company: CompanyProfile | null;
}

export async function getCurrentUserContext(): Promise<AuthContext> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      authenticated: false,
      emailVerified: false,
      userId: null,
      email: null,
      role: null,
      permissions: [],
      profile: null,
      company: null,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      configured: false,
      authenticated: false,
      emailVerified: false,
      userId: null,
      email: null,
      role: null,
      permissions: [],
      profile: null,
      company: null,
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      configured: true,
      authenticated: false,
      emailVerified: false,
      userId: null,
      email: null,
      role: null,
      permissions: [],
      profile: null,
      company: null,
    };
  }

  const emailVerified = Boolean(user.email_confirmed_at);

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle<UserProfile>();

  const { data: permsRows } = await supabase
    .from('role_permissions')
    .select('permission_key')
    .eq('user_id', user.id);

  let company: CompanyProfile | null = null;
  const role: UserRole = profile?.role ?? ((user.user_metadata?.role as UserRole) || 'learner');

  if (role === 'company') {
    const { data: comp } = await supabase
      .from('company_profiles')
      .select('*')
      .eq('owner_id', user.id)
      .maybeSingle<CompanyProfile>();
    company = comp ?? null;
  }

  // Sync email verification status if Supabase Auth shows confirmed but profile row is pending
  if (emailVerified && profile && !profile.is_email_verified) {
    await supabase
      .from('profiles')
      .update({
        is_email_verified: true,
        account_status:
          profile.account_status === 'pending_verification'
            ? 'active'
            : profile.account_status,
      })
      .eq('id', user.id);
    profile.is_email_verified = true;
    if (profile.account_status === 'pending_verification') {
      profile.account_status = 'active';
    }
  }

  return {
    configured: true,
    authenticated: true,
    emailVerified,
    userId: user.id,
    email: user.email ?? null,
    role,
    permissions: (permsRows ?? []).map((r) => r.permission_key),
    profile: profile ?? null,
    company,
  };
}

export function canAccessProtectedFeatures(ctx: AuthContext): boolean {
  if (!ctx.configured || !ctx.authenticated || !ctx.emailVerified) return false;
  if (!ctx.profile) return false;
  return ctx.profile.account_status === 'active';
}
