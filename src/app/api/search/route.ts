import { NextResponse } from 'next/server';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { SERVICE_DEPARTMENTS } from '@/data/services-catalog';
import { LEARNING_PATHS_CATALOG } from '@/data/learning-catalog';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  if (!q) {
    return NextResponse.json({ results: [] });
  }

  const ctx = await getCurrentUserContext();
  const supabase = await createServerSupabaseClient();

  const results: { type: string; title: string; subtitle: string; href: string }[] = [];

  // Services are visible to all roles (especially Companies, Visitors, Admins)
  for (const dept of SERVICE_DEPARTMENTS) {
    const matchesDept =
      dept.name.toLowerCase().includes(q) ||
      dept.description.toLowerCase().includes(q) ||
      dept.groups.some((g) => g.items.some((i) => i.toLowerCase().includes(q)));

    if (matchesDept) {
      results.push({
        type: 'Service',
        title: dept.name,
        subtitle: dept.description,
        href: `/services/${dept.slug}`,
      });
    }
  }

  // Learning paths: visible to learners, admins, and public visitors (companies focus on services & own projects)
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

    // Posts (visibility-filtered)
    let postsQuery = supabase
      .from('posts')
      .select('id, caption, learning_category, is_official_announcement')
      .eq('is_removed', false)
      .ilike('caption', safePattern)
      .limit(8);

    if (ctx.role === 'company') {
      postsQuery = postsQuery.or('visibility.eq.public,is_official_announcement.eq.true');
    }

    const { data: postRows } = await postsQuery;
    for (const p of postRows ?? []) {
      results.push({
        type: p.is_official_announcement ? 'Announcement' : 'Community Post',
        title: p.caption.slice(0, 80),
        subtitle: p.learning_category || 'Community',
        href: `/posts#${p.id}`,
      });
    }

    // Role-scoped project search
    if (ctx.role === 'company' && ctx.company) {
      const { data: compProjs } = await supabase
        .from('company_projects')
        .select('id, title, status')
        .eq('company_id', ctx.company.id)
        .ilike('title', safePattern)
        .limit(8);
      for (const cp of compProjs ?? []) {
        results.push({
          type: 'Project',
          title: cp.title,
          subtitle: cp.status.replace(/_/g, ' '),
          href: '/projects',
        });
      }
    } else if (ctx.role === 'learner' && ctx.userId) {
      const { data: myAssigns } = await supabase
        .from('project_assignments')
        .select('project_id, company_projects(id, title, status)')
        .eq('partner_user_id', ctx.userId)
        .neq('status', 'removed');
      for (const a of myAssigns ?? []) {
        const proj = a.company_projects as unknown as {
          id: string;
          title: string;
          status: string;
        } | null;
        if (proj && proj.title.toLowerCase().includes(q)) {
          results.push({
            type: 'Assigned Project',
            title: proj.title,
            subtitle: proj.status.replace(/_/g, ' '),
            href: '/projects',
          });
        }
      }
    } else if (ctx.role === 'admin') {
      const [uRes, cRes, pRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, role')
          .ilike('full_name', safePattern)
          .limit(5),
        supabase
          .from('company_profiles')
          .select('id, company_name, industry')
          .ilike('company_name', safePattern)
          .limit(5),
        supabase
          .from('company_projects')
          .select('id, title, status')
          .ilike('title', safePattern)
          .limit(5),
      ]);
      for (const u of uRes.data ?? []) {
        results.push({
          type: 'User',
          title: u.full_name,
          subtitle: u.role,
          href: '/admin',
        });
      }
      for (const c of cRes.data ?? []) {
        results.push({
          type: 'Company',
          title: c.company_name,
          subtitle: c.industry,
          href: '/admin',
        });
      }
      for (const p of pRes.data ?? []) {
        results.push({
          type: 'Project',
          title: p.title,
          subtitle: p.status.replace(/_/g, ' '),
          href: '/admin',
        });
      }
    }
  }

  return NextResponse.json({ results });
}
