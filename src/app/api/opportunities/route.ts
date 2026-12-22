import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { logAuditEvent } from '@/lib/security/audit';

const interestSchema = z.object({
  action: z.literal('express_interest'),
  opportunityId: z.string().uuid(),
  statement: z.string().min(10).max(2000),
  portfolioLink: z.string().url().optional().or(z.literal('')),
});

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  if (ctx.role === 'company') {
    const { data } = ctx.company
      ? await supabase
          .from('opportunities')
          .select('id, title, opportunity_type, description, required_skills, eligibility_criteria, deadline, status, is_published_to_learners, created_at')
          .eq('company_id', ctx.company.id)
          .order('created_at', { ascending: false })
      : { data: [] };

    return NextResponse.json({ role: 'company', opportunities: data ?? [], interests: [] });
  }

  // Learners & Admins: learners see ONLY intentionally published open opportunities (no confidential company details)
  let oppQuery = supabase
    .from('opportunities')
    .select('id, title, opportunity_type, description, required_skills, eligibility_criteria, deadline, status, is_published_to_learners, created_at')
    .order('created_at', { ascending: false });

  if (ctx.role !== 'admin') {
    oppQuery = oppQuery.eq('is_published_to_learners', true).eq('status', 'open');
  }

  const [oppRes, intRes] = await Promise.all([
    oppQuery,
    supabase
      .from('opportunity_interests')
      .select('id, opportunity_id, status, statement, created_at')
      .eq('user_id', ctx.userId),
  ]);

  return NextResponse.json({
    role: ctx.role,
    opportunities: oppRes.data ?? [],
    interests: intRes.data ?? [],
  });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }
  if (ctx.role === 'company') {
    return NextResponse.json(
      { error: 'Company accounts submit requirements through Services rather than learner applications.' },
      { status: 403 }
    );
  }

  const parsed = interestSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Provide a statement of at least 10 characters.' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { data: opp } = await supabase
    .from('opportunities')
    .select('id, is_published_to_learners, status')
    .eq('id', parsed.data.opportunityId)
    .maybeSingle();

  if (!opp || !opp.is_published_to_learners || opp.status !== 'open') {
    return NextResponse.json({ error: 'This opportunity is not open.' }, { status: 404 });
  }

  const { error } = await supabase.from('opportunity_interests').upsert(
    {
      opportunity_id: parsed.data.opportunityId,
      user_id: ctx.userId,
      statement: sanitizePlainText(parsed.data.statement, 2000),
      portfolio_link: parsed.data.portfolioLink || null,
      status: 'submitted',
    },
    { onConflict: 'opportunity_id,user_id' }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAuditEvent({
    actorId: ctx.userId,
    actorRole: ctx.role,
    action: 'opportunity.interest_submitted',
    entityType: 'opportunity',
    entityId: parsed.data.opportunityId,
  });

  return NextResponse.json({ ok: true });
}
