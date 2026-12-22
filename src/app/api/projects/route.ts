import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { logAuditEvent } from '@/lib/security/audit';

const partnerSubmitSchema = z.object({
  action: z.literal('submit_task_work'),
  projectId: z.string().uuid(),
  taskId: z.string().uuid().optional().nullable(),
  summary: z.string().min(10).max(3000),
  githubUrl: z.string().url().optional().or(z.literal('')),
});

const companyDeliverableSchema = z.object({
  action: z.literal('deliverable_feedback'),
  deliverableId: z.string().uuid(),
  decision: z.enum(['accepted', 'revision_requested']),
  feedback: z.string().max(1500).optional(),
});

const postSchema = z.discriminatedUnion('action', [
  partnerSubmitSchema,
  companyDeliverableSchema,
]);

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  if (ctx.role === 'company') {
    if (!ctx.company) {
      return NextResponse.json({ role: 'company', projects: [], enquiries: [], invoices: [] });
    }
    const [projRes, enqRes, invRes] = await Promise.all([
      supabase
        .from('company_projects')
        .select(
          'id, title, description, agreed_scope, deliverables_summary, status, progress_percent, start_date, target_end_date, agreed_budget, currency, project_milestones(id, title, description, due_date, status, client_visible), project_deliverables(id, title, description, status, client_feedback, delivered_at)'
        )
        .eq('company_id', ctx.company.id)
        .order('updated_at', { ascending: false }),
      supabase
        .from('service_enquiries')
        .select('id, project_title, status, budget_range, expected_timeline, created_at')
        .eq('company_id', ctx.company.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('invoices')
        .select('id, invoice_number, amount, currency, status, due_date, issued_at, paid_at')
        .eq('company_id', ctx.company.id)
        .order('issued_at', { ascending: false }),
    ]);

    return NextResponse.json({
      role: 'company',
      projects: projRes.data ?? [],
      enquiries: enqRes.data ?? [],
      invoices: invRes.data ?? [],
    });
  }

  if (ctx.role === 'learner') {
    const [assignRes, tasksRes, subsRes, compRes] = await Promise.all([
      supabase
        .from('project_assignments')
        .select(
          'id, project_id, role_title, responsibilities, is_paid, agreed_compensation, currency, status, assigned_at, company_projects(id, title, description, agreed_scope, status, progress_percent, target_end_date)'
        )
        .eq('partner_user_id', ctx.userId)
        .neq('status', 'removed')
        .order('assigned_at', { ascending: false }),
      supabase
        .from('project_tasks')
        .select('*')
        .eq('assigned_to_user_id', ctx.userId)
        .order('created_at', { ascending: false }),
      supabase
        .from('project_submissions')
        .select('*, project_reviews(decision, feedback, created_at)')
        .eq('submitted_by_user_id', ctx.userId)
        .order('submitted_at', { ascending: false }),
      supabase
        .from('partner_compensation')
        .select('*, company_projects(title)')
        .eq('partner_user_id', ctx.userId)
        .order('created_at', { ascending: false }),
    ]);

    return NextResponse.json({
      role: 'learner',
      assignments: assignRes.data ?? [],
      tasks: tasksRes.data ?? [],
      submissions: subsRes.data ?? [],
      compensation: compRes.data ?? [],
    });
  }

  // Admin overview
  const { data: allProjects } = await supabase
    .from('company_projects')
    .select('id, title, status, progress_percent, target_end_date, company_profiles(company_name)')
    .order('updated_at', { ascending: false })
    .limit(50);

  return NextResponse.json({ role: 'admin', projects: allProjects ?? [] });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = postSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid project action payload.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  if (parsed.data.action === 'submit_task_work') {
    if (ctx.role === 'company') {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const { data: assignment } = await supabase
      .from('project_assignments')
      .select('id')
      .eq('project_id', parsed.data.projectId)
      .eq('partner_user_id', ctx.userId)
      .neq('status', 'removed')
      .maybeSingle();

    if (!assignment) {
      return NextResponse.json(
        { error: 'You are not assigned to this project.' },
        { status: 403 }
      );
    }

    const { error } = await supabase.from('project_submissions').insert({
      project_id: parsed.data.projectId,
      task_id: parsed.data.taskId ?? null,
      submitted_by_user_id: ctx.userId,
      summary: sanitizePlainText(parsed.data.summary, 3000),
      github_url: parsed.data.githubUrl || null,
      status: 'submitted',
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (parsed.data.taskId) {
      await supabase
        .from('project_tasks')
        .update({ status: 'submitted' })
        .eq('id', parsed.data.taskId)
        .eq('assigned_to_user_id', ctx.userId);
    }

    await logAuditEvent({
      actorId: ctx.userId,
      actorRole: ctx.role,
      action: 'project.partner_submission',
      entityType: 'company_project',
      entityId: parsed.data.projectId,
    });

    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === 'deliverable_feedback') {
    if (ctx.role !== 'company' || !ctx.company) {
      return NextResponse.json({ error: 'Only authorised company accounts can review deliverables.' }, { status: 403 });
    }

    const { error } = await supabase
      .from('project_deliverables')
      .update({
        status: parsed.data.decision,
        client_feedback: parsed.data.feedback
          ? sanitizePlainText(parsed.data.feedback, 1500)
          : null,
      })
      .eq('id', parsed.data.deliverableId);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await logAuditEvent({
      actorId: ctx.userId,
      actorRole: ctx.role,
      action: `project.deliverable_${parsed.data.decision}`,
      entityType: 'project_deliverable',
      entityId: parsed.data.deliverableId,
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
}
