import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import { logAuditEvent } from '@/lib/security/audit';
import { evaluateAndAwardUserRecognition } from '@/lib/achievements/engine';

const PROJECT_STATUSES = [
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
  'cancelled',
] as const;

const adminActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('update_user_status'),
    userId: z.string().uuid(),
    accountStatus: z.enum(['active', 'restricted', 'deactivated']),
    adminNotes: z.string().max(1000).optional(),
  }),
  z.object({
    action: z.literal('verify_company'),
    companyId: z.string().uuid(),
    isVerified: z.boolean(),
    accountStatus: z.enum(['active', 'restricted', 'deactivated']).optional(),
  }),
  z.object({
    action: z.literal('create_project'),
    companyId: z.string().uuid(),
    enquiryId: z.string().uuid().optional().nullable(),
    title: z.string().min(3).max(160),
    description: z.string().min(10).max(3000),
    agreedScope: z.string().min(5).max(3000),
    deliverablesSummary: z.string().min(5).max(2000),
    agreedBudget: z.number().min(0).optional(),
    targetEndDate: z.string().optional().nullable(),
  }),
  z.object({
    action: z.literal('update_project_status'),
    projectId: z.string().uuid(),
    status: z.enum(PROJECT_STATUSES),
    progressPercent: z.number().int().min(0).max(100),
  }),
  z.object({
    action: z.literal('assign_partner_manually'),
    projectId: z.string().uuid(),
    partnerUserId: z.string().uuid(),
    roleTitle: z.string().min(2).max(100),
    responsibilities: z.string().min(5).max(1500),
    isPaid: z.boolean(),
    agreedCompensation: z.number().min(0),
  }),
  z.object({
    action: z.literal('create_project_task'),
    projectId: z.string().uuid(),
    assignedToUserId: z.string().uuid(),
    title: z.string().min(3).max(160),
    dueDate: z.string().optional().nullable(),
  }),
  z.object({
    action: z.literal('publish_deliverable'),
    projectId: z.string().uuid(),
    title: z.string().min(3).max(160),
    description: z.string().min(5).max(2000),
  }),
  z.object({
    action: z.literal('issue_invoice'),
    projectId: z.string().uuid(),
    companyId: z.string().uuid(),
    invoiceNumber: z.string().min(3).max(40),
    amount: z.number().positive(),
    dueDate: z.string().optional().nullable(),
  }),
  z.object({
    action: z.literal('mark_compensation_paid'),
    compensationId: z.string().uuid(),
  }),
  z.object({
    action: z.literal('create_learning_path'),
    title: z.string().min(3).max(160),
    category: z.string().min(2).max(80),
    description: z.string().min(10).max(2000),
    estimatedHours: z.number().int().min(1).max(500),
  }),
  z.object({
    action: z.literal('review_learner_submission'),
    submissionId: z.string().uuid(),
    status: z.enum(['approved', 'revision_requested']),
    reviewNotes: z.string().min(3).max(1500),
    verifiedSkillToAward: z.string().max(80).optional(),
  }),
  z.object({
    action: z.literal('moderate_report'),
    reportId: z.string().uuid(),
    decision: z.enum(['action_taken', 'dismissed']),
    postId: z.string().uuid().optional().nullable(),
  }),
  z.object({
    action: z.literal('publish_announcement'),
    caption: z.string().min(5).max(2000),
    category: z.string().max(80).optional(),
  }),
  z.object({
    action: z.literal('reply_support_ticket'),
    ticketId: z.string().uuid(),
    status: z.enum(['open', 'in_progress', 'awaiting_response', 'resolved', 'closed']),
    replyBody: z.string().min(2).max(2000),
  }),
  z.object({
    action: z.literal('create_opportunity'),
    companyId: z.string().uuid().optional().nullable(),
    title: z.string().min(3).max(160),
    opportunityType: z.enum(['project', 'internship', 'job']),
    description: z.string().min(10).max(3000),
    requiredSkills: z.array(z.string()).max(20),
    eligibilityCriteria: z.string().min(5).max(1000),
    deadline: z.string().optional().nullable(),
    isPublishedToLearners: z.boolean(),
  }),
  z.object({
    action: z.literal('toggle_opportunity_publish'),
    opportunityId: z.string().uuid(),
    isPublishedToLearners: z.boolean(),
    status: z.enum(['draft', 'open', 'closed', 'filled']).optional(),
  }),
  z.object({
    action: z.literal('review_opportunity_interest'),
    interestId: z.string().uuid(),
    userId: z.string().uuid(),
    status: z.enum(['submitted', 'shortlisted', 'assigned', 'declined']),
    adminNotes: z.string().max(1000).optional(),
  }),
  z.object({
    action: z.literal('reply_user_message'),
    conversationId: z.string().uuid(),
    body: z.string().min(1).max(3000),
    markResolved: z.boolean().optional(),
  }),
  z.object({
    action: z.literal('update_conversation_status'),
    conversationId: z.string().uuid(),
    status: z.enum(['open', 'resolved', 'closed']),
  }),
  z.object({
    action: z.literal('mark_conversation_read'),
    conversationId: z.string().uuid(),
  }),
  z.object({
    action: z.literal('review_final_project'),
    finalProjectId: z.string().uuid(),
    status: z.enum(['approved', 'revision_requested']),
    verifiedSkillToAward: z.string().max(80).optional(),
  }),
]);

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.emailVerified || ctx.role !== 'admin') {
    return NextResponse.json({ error: 'Administrator authorisation required.' }, { status: 403 });
  }

  const adminDb = createAdminSupabaseClient();
  const supabase = adminDb ?? (await createServerSupabaseClient());
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const [
    usersRes,
    companiesRes,
    enrolCountRes,
    completedCountRes,
    enquiriesRes,
    projectsRes,
    invoicesRes,
    compRes,
    submissionsRes,
    reportsRes,
    ticketsRes,
    aiUsageRes,
    auditRes,
    oppsRes,
    oppInterestsRes,
    conversationsRes,
    finalProjectsRes,
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, role, full_name, email, country, skills, verified_skills, is_email_verified, account_status, admin_notes, created_at')
      .order('created_at', { ascending: false })
      .limit(100),
    supabase.from('company_profiles').select('*').order('created_at', { ascending: false }).limit(50),
    supabase.from('user_enrolments').select('id', { count: 'exact', head: true }),
    supabase
      .from('user_enrolments')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'completed'),
    supabase
      .from('service_enquiries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('company_projects')
      .select('*, company_profiles(company_name), project_assignments(id, partner_user_id, role_title, is_paid, agreed_compensation)')
      .order('updated_at', { ascending: false })
      .limit(50),
    supabase.from('invoices').select('*').order('issued_at', { ascending: false }).limit(50),
    supabase
      .from('partner_compensation')
      .select('*, company_projects(title)')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('assignment_submissions')
      .select('*, assignments(title)')
      .order('submitted_at', { ascending: false })
      .limit(40),
    supabase
      .from('post_reports')
      .select('*, posts(caption)')
      .order('created_at', { ascending: false })
      .limit(40),
    supabase
      .from('support_tickets')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(40),
    supabase
      .from('ai_usage_records')
      .select('id', { count: 'exact', head: true }),
    supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(40),
    supabase
      .from('opportunities')
      .select('*, company_profiles(company_name)')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('opportunity_interests')
      .select('*, opportunities(title), profiles(full_name, email, verified_skills)')
      .order('created_at', { ascending: false })
      .limit(60),
    supabase
      .from('conversations')
      .select(
        'id, subject, conversation_type, status, topic_category, resolved_at, created_by, created_at, updated_at, messages(id, sender_id, body, created_at), conversation_participants(user_id, role_in_thread, last_read_at)'
      )
      .order('updated_at', { ascending: false })
      .limit(80),
    supabase
      .from('final_projects')
      .select('*, learning_paths(title), profiles(full_name, email)')
      .order('submitted_at', { ascending: false })
      .limit(40),
  ]);

  const users = usersRes.data ?? [];
  const projects = projectsRes.data ?? [];
  const invoices = invoicesRes.data ?? [];
  const tickets = ticketsRes.data ?? [];

  let convRows = conversationsRes.data;
  if (conversationsRes.error && (conversationsRes.error.code === '42703' || conversationsRes.error.message?.includes('topic_category'))) {
    const convFallback = await supabase
      .from('conversations')
      .select(
        'id, subject, conversation_type, status, created_by, created_at, updated_at, messages(id, sender_id, body, created_at), conversation_participants(user_id, role_in_thread, last_read_at)'
      )
      .order('updated_at', { ascending: false })
      .limit(80);
    convRows = (convFallback.data as unknown as typeof convRows) ?? [];
  }

  const userMap = new Map(users.map((u) => [u.id, u]));
  type RawAdminConv = {
    id: string;
    subject: string;
    conversation_type: string;
    status: string;
    topic_category?: string;
    resolved_at?: string | null;
    created_by: string;
    created_at: string;
    updated_at: string;
    messages?: { id: string; sender_id: string; body: string; created_at: string }[];
    conversation_participants?: { user_id: string; role_in_thread: string; last_read_at: string | null }[];
  };
  const conversations = ((convRows ?? []) as unknown as RawAdminConv[]).map((conv) => {
    const msgs = [...(conv.messages ?? [])].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    const adminParticipant = (conv.conversation_participants ?? []).find(
      (p) => p.user_id === ctx.userId
    );
    const lastReadMs = adminParticipant?.last_read_at
      ? new Date(adminParticipant.last_read_at).getTime()
      : 0;
    const unreadForAdmin = msgs.filter(
      (m) => m.sender_id !== ctx.userId && userMap.get(m.sender_id)?.role !== 'admin' && new Date(m.created_at).getTime() > lastReadMs
    ).length;
    const senderProfile = userMap.get(conv.created_by) ?? null;

    return {
      ...conv,
      topic_category: conv.topic_category || 'general',
      messages: msgs.map((m) => ({
        ...m,
        sender_name: userMap.get(m.sender_id)?.full_name || 'User',
        sender_role: userMap.get(m.sender_id)?.role || 'learner',
      })),
      senderProfile,
      unreadCount: unreadForAdmin,
    };
  });

  conversations.sort((a, b) => {
    if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
    if (b.unreadCount > 0 && a.unreadCount === 0) return 1;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  const unreadMessagesCount = conversations.reduce((s, c) => s + c.unreadCount, 0);

  const stats = {
    totalUsers: users.length,
    verifiedUsers: users.filter((u) => u.is_email_verified).length,
    totalCompanies: (companiesRes.data ?? []).length,
    totalEnrolments: enrolCountRes.count ?? 0,
    completedPaths: completedCountRes.count ?? 0,
    totalEnquiries: (enquiriesRes.data ?? []).length,
    activeProjects: projects.filter((p) =>
      ['confirmed', 'in_progress', 'under_review', 'revision_requested'].includes(p.status)
    ).length,
    completedProjects: projects.filter((p) => p.status === 'completed').length,
    paidRevenue: invoices
      .filter((i) => i.status === 'paid')
      .reduce((acc, i) => acc + Number(i.amount || 0), 0),
    pendingTickets: tickets.filter((t) => ['open', 'in_progress'].includes(t.status)).length,
    unreadMessages: unreadMessagesCount,
    aiRequestsCount: aiUsageRes.count ?? 0,
  };

  return NextResponse.json({
    stats,
    users,
    companies: companiesRes.data ?? [],
    enquiries: enquiriesRes.data ?? [],
    projects,
    invoices,
    compensation: compRes.data ?? [],
    submissions: submissionsRes.data ?? [],
    finalProjects: finalProjectsRes.data ?? [],
    reports: reportsRes.data ?? [],
    tickets,
    conversations,
    auditLogs: auditRes.data ?? [],
    opportunities: oppsRes.data ?? [],
    opportunityInterests: oppInterestsRes.data ?? [],
  });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.emailVerified || ctx.role !== 'admin' || !ctx.userId) {
    return NextResponse.json({ error: 'Administrator authorisation required.' }, { status: 403 });
  }

  const parsed = adminActionSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid admin payload.' },
      { status: 400 }
    );
  }

  const adminDb = createAdminSupabaseClient();
  const db = adminDb ?? (await createServerSupabaseClient());
  if (!db) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const d = parsed.data;

  if (d.action === 'update_user_status') {
    const { error } = await db
      .from('profiles')
      .update({
        account_status: d.accountStatus,
        admin_notes: d.adminNotes ? sanitizePlainText(d.adminNotes, 1000) : null,
      })
      .eq('id', d.userId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'verify_company') {
    const { error } = await db
      .from('company_profiles')
      .update({
        is_verified: d.isVerified,
        ...(d.accountStatus ? { account_status: d.accountStatus } : {}),
      })
      .eq('id', d.companyId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'create_project') {
    const { data: proj, error } = await db
      .from('company_projects')
      .insert({
        company_id: d.companyId,
        enquiry_id: d.enquiryId ?? null,
        title: sanitizePlainText(d.title, 160),
        description: sanitizePlainText(d.description, 3000),
        agreed_scope: sanitizePlainText(d.agreedScope, 3000),
        deliverables_summary: sanitizePlainText(d.deliverablesSummary, 2000),
        agreed_budget: d.agreedBudget ?? null,
        target_end_date: d.targetEndDate || null,
        status: 'confirmed',
        created_by: ctx.userId,
      })
      .select('id')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (d.enquiryId) {
      await db.from('service_enquiries').update({ status: 'converted' }).eq('id', d.enquiryId);
    }
    await logAuditEvent({
      actorId: ctx.userId,
      actorRole: 'admin',
      action: 'admin.project_created',
      entityType: 'company_project',
      entityId: proj?.id ?? null,
    });
    return NextResponse.json({ ok: true, projectId: proj?.id });
  } else if (d.action === 'update_project_status') {
    const { error } = await db
      .from('company_projects')
      .update({
        status: d.status,
        progress_percent: d.progressPercent,
        updated_at: new Date().toISOString(),
      })
      .eq('id', d.projectId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'assign_partner_manually') {
    const { data: assign, error } = await db
      .from('project_assignments')
      .upsert(
        {
          project_id: d.projectId,
          partner_user_id: d.partnerUserId,
          role_title: sanitizePlainText(d.roleTitle, 100),
          responsibilities: sanitizePlainText(d.responsibilities, 1500),
          is_paid: d.isPaid,
          agreed_compensation: d.agreedCompensation,
          assigned_by: ctx.userId,
          status: 'active',
        },
        { onConflict: 'project_id,partner_user_id' }
      )
      .select('id')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (d.isPaid && d.agreedCompensation > 0 && assign) {
      await db.from('partner_compensation').insert({
        project_id: d.projectId,
        assignment_id: assign.id,
        partner_user_id: d.partnerUserId,
        amount: d.agreedCompensation,
        status: 'pending',
        agreement_notes: `Manual assignment (${sanitizePlainText(d.roleTitle, 100)})`,
      });
    }

    await db.from('notifications').insert({
      user_id: d.partnerUserId,
      category: 'project',
      title: 'New Project Assignment from LYCANOR',
      body: `You have been manually selected as ${sanitizePlainText(d.roleTitle, 80)}. Open LYCANOR Projects for details.`,
      link_url: '/projects',
    });
  } else if (d.action === 'create_project_task') {
    const { error } = await db.from('project_tasks').insert({
      project_id: d.projectId,
      assigned_to_user_id: d.assignedToUserId,
      title: sanitizePlainText(d.title, 160),
      due_date: d.dueDate || null,
      status: 'todo',
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'publish_deliverable') {
    const { error } = await db.from('project_deliverables').insert({
      project_id: d.projectId,
      title: sanitizePlainText(d.title, 160),
      description: sanitizePlainText(d.description, 2000),
      status: 'approved_for_client',
      approved_by: ctx.userId,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'issue_invoice') {
    const { error } = await db.from('invoices').insert({
      project_id: d.projectId,
      company_id: d.companyId,
      invoice_number: sanitizePlainText(d.invoiceNumber, 40),
      amount: d.amount,
      status: 'pending',
      due_date: d.dueDate || null,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'mark_compensation_paid') {
    const { error } = await db
      .from('partner_compensation')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', d.compensationId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'create_learning_path') {
    const slug = d.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const { error } = await db.from('learning_paths').insert({
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      title: sanitizePlainText(d.title, 160),
      category: sanitizePlainText(d.category, 80),
      description: sanitizePlainText(d.description, 2000),
      introduction: sanitizePlainText(d.description, 2000),
      estimated_hours: d.estimatedHours,
      is_published: true,
      created_by: ctx.userId,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'review_learner_submission') {
    const { data: subRow, error } = await db
      .from('assignment_submissions')
      .update({
        status: d.status,
        human_review_notes: sanitizePlainText(d.reviewNotes, 1500),
        reviewed_by: ctx.userId,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', d.submissionId)
      .select('user_id')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (subRow?.user_id && d.status === 'approved' && d.verifiedSkillToAward) {
      const { data: prof } = await db
        .from('profiles')
        .select('verified_skills')
        .eq('id', subRow.user_id)
        .maybeSingle();
      const currentSkills = (prof?.verified_skills as string[]) || [];
      const skill = sanitizePlainText(d.verifiedSkillToAward, 80);
      if (skill && !currentSkills.includes(skill)) {
        await db
          .from('profiles')
          .update({ verified_skills: [...currentSkills, skill] })
          .eq('id', subRow.user_id);
      }
    }
    if (subRow?.user_id && d.status === 'approved') {
      await evaluateAndAwardUserRecognition(subRow.user_id);
    }
  } else if (d.action === 'moderate_report') {
    await db
      .from('post_reports')
      .update({
        status: d.decision,
        reviewed_by: ctx.userId,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', d.reportId);

    if (d.decision === 'action_taken' && d.postId) {
      await db.from('posts').update({ is_removed: true }).eq('id', d.postId);
    }
  } else if (d.action === 'publish_announcement') {
    const { error } = await db.from('posts').insert({
      author_id: ctx.userId,
      caption: sanitizePlainText(d.caption, 2000),
      learning_category: d.category ? sanitizePlainText(d.category, 80) : 'Announcement',
      visibility: 'public',
      is_official_announcement: true,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'reply_support_ticket') {
    await db
      .from('support_tickets')
      .update({
        status: d.status,
        assigned_admin_id: ctx.userId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', d.ticketId);
    await db.from('ticket_messages').insert({
      ticket_id: d.ticketId,
      sender_id: ctx.userId,
      body: sanitizePlainText(d.replyBody, 2000),
      is_admin_reply: true,
    });
  } else if (d.action === 'create_opportunity') {
    const { error } = await db.from('opportunities').insert({
      company_id: d.companyId || null,
      title: sanitizePlainText(d.title, 160),
      opportunity_type: d.opportunityType,
      description: sanitizePlainText(d.description, 3000),
      required_skills: d.requiredSkills.map((s) => sanitizePlainText(s, 50)).filter(Boolean),
      eligibility_criteria: sanitizePlainText(d.eligibilityCriteria, 1000),
      deadline: d.deadline || null,
      is_published_to_learners: d.isPublishedToLearners,
      status: d.isPublishedToLearners ? 'open' : 'draft',
      created_by: ctx.userId,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'toggle_opportunity_publish') {
    const { error } = await db
      .from('opportunities')
      .update({
        is_published_to_learners: d.isPublishedToLearners,
        ...(d.status ? { status: d.status } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq('id', d.opportunityId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else if (d.action === 'review_opportunity_interest') {
    const { error } = await db
      .from('opportunity_interests')
      .update({
        status: d.status,
        admin_notes: d.adminNotes ? sanitizePlainText(d.adminNotes, 1000) : null,
      })
      .eq('id', d.interestId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await db.from('notifications').insert({
      user_id: d.userId,
      category: 'project',
      title: `Opportunity Update: ${d.status}`,
      body: `LYCANOR administration updated your opportunity expression of interest to "${d.status}".`,
      link_url: '/opportunities',
    });
  } else if (d.action === 'reply_user_message') {
    const cleanReply = sanitizePlainText(d.body, 3000);
    const nowIso = new Date().toISOString();

    const { data: convRow } = await db
      .from('conversations')
      .select('id, subject, created_by')
      .eq('id', d.conversationId)
      .maybeSingle();

    if (!convRow) {
      return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });
    }

    await db.from('conversation_participants').upsert(
      {
        conversation_id: d.conversationId,
        user_id: ctx.userId,
        role_in_thread: 'admin',
        last_read_at: nowIso,
      },
      { onConflict: 'conversation_id,user_id' }
    );

    const { error: msgErr } = await db.from('messages').insert({
      conversation_id: d.conversationId,
      sender_id: ctx.userId,
      body: cleanReply,
    });
    if (msgErr) return NextResponse.json({ error: msgErr.message }, { status: 400 });

    await db
      .from('conversations')
      .update({
        updated_at: nowIso,
        ...(d.markResolved
          ? { status: 'resolved', resolved_at: nowIso, resolved_by: ctx.userId }
          : {}),
      })
      .eq('id', d.conversationId);

    const { data: parts } = await db
      .from('conversation_participants')
      .select('user_id')
      .eq('conversation_id', d.conversationId);

    const recipientIds = Array.from(
      new Set([convRow.created_by, ...(parts ?? []).map((p) => p.user_id)])
    ).filter((uid) => uid && uid !== ctx.userId);

    for (const uid of recipientIds) {
      await db.from('notifications').insert({
        user_id: uid,
        category: 'support',
        title: `Admin reply in "${convRow.subject}"`,
        body: cleanReply.slice(0, 140),
        link_url: '/messages',
      });
    }
  } else if (d.action === 'update_conversation_status') {
    const nowIso = new Date().toISOString();
    const { data: convRow, error } = await db
      .from('conversations')
      .update({
        status: d.status,
        resolved_at: d.status === 'resolved' ? nowIso : null,
        resolved_by: d.status === 'resolved' ? ctx.userId : null,
        updated_at: nowIso,
      })
      .eq('id', d.conversationId)
      .select('created_by, subject')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (convRow?.created_by && d.status === 'resolved') {
      await db.from('notifications').insert({
        user_id: convRow.created_by,
        category: 'support',
        title: `Conversation resolved: ${convRow.subject}`,
        body: 'LYCANOR Administration marked this conversation as resolved.',
        link_url: '/messages',
      });
    }
  } else if (d.action === 'mark_conversation_read') {
    await db.from('conversation_participants').upsert(
      {
        conversation_id: d.conversationId,
        user_id: ctx.userId,
        role_in_thread: 'admin',
        last_read_at: new Date().toISOString(),
      },
      { onConflict: 'conversation_id,user_id' }
    );
  } else if (d.action === 'review_final_project') {
    const { data: fpRow, error } = await db
      .from('final_projects')
      .update({ status: d.status })
      .eq('id', d.finalProjectId)
      .select('user_id, title')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (fpRow?.user_id) {
      if (d.status === 'approved' && d.verifiedSkillToAward) {
        const { data: prof } = await db
          .from('profiles')
          .select('verified_skills')
          .eq('id', fpRow.user_id)
          .maybeSingle();
        const currentSkills = (prof?.verified_skills as string[]) || [];
        const skill = sanitizePlainText(d.verifiedSkillToAward, 80);
        if (skill && !currentSkills.includes(skill)) {
          await db
            .from('profiles')
            .update({ verified_skills: [...currentSkills, skill] })
            .eq('id', fpRow.user_id);
        }
      }
      await db.from('notifications').insert({
        user_id: fpRow.user_id,
        category: 'review',
        title: `Final Project ${d.status === 'approved' ? 'Approved' : 'Revision Requested'}: ${fpRow.title}`,
        body:
          d.status === 'approved'
            ? 'Your capstone project was approved by LYCANOR reviewers. Visit Achievements to view your badge and certificate.'
            : 'Please review feedback and resubmit updated project evidence.',
        link_url: '/achievements',
      });
      if (d.status === 'approved') {
        await evaluateAndAwardUserRecognition(fpRow.user_id);
      }
    }
  }

  await logAuditEvent({
    actorId: ctx.userId,
    actorRole: 'admin',
    action: `admin.${d.action}`,
    entityType: 'admin_operation',
    metadata: { action: d.action },
  });

  return NextResponse.json({ ok: true });
}
