import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';
import { sanitizePlainText } from '@/lib/security/validation';
import { logAuditEvent } from '@/lib/security/audit';

const enquirySchema = z.object({
  contactName: z.string().min(2).max(100),
  contactEmail: z.string().email(),
  companyName: z.string().min(2).max(120),
  serviceDepartmentSlug: z.string().min(1).max(120),
  projectTitle: z.string().min(3).max(160),
  projectDescription: z.string().min(15).max(4000),
  expectedDeliverables: z.string().min(5).max(2000),
  budgetRange: z.string().min(2).max(80),
  expectedTimeline: z.string().min(2).max(80),
  referenceNotes: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'services:enquiry'), 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many enquiries submitted recently. Please wait a minute.' },
      { status: 429 }
    );
  }

  const parsed = enquirySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please complete all enquiry fields.' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const adminDb = createAdminSupabaseClient();
  const db = adminDb ?? supabase;

  if (!db) {
    return NextResponse.json(
      {
        error:
          'Database is not configured yet. Set Supabase credentials in .env.local to store enquiries.',
      },
      { status: 503 }
    );
  }

  const ctx = await getCurrentUserContext();

  const { data: dept } = await db
    .from('service_categories')
    .select('id')
    .eq('slug', parsed.data.serviceDepartmentSlug)
    .maybeSingle();

  const { data: inserted, error } = await db
    .from('service_enquiries')
    .insert({
      company_id: ctx.company?.id ?? null,
      submitted_by_user_id: ctx.userId ?? null,
      contact_name: sanitizePlainText(parsed.data.contactName, 100),
      contact_email: parsed.data.contactEmail,
      company_name: sanitizePlainText(parsed.data.companyName, 120),
      service_category_id: dept?.id ?? null,
      project_title: sanitizePlainText(parsed.data.projectTitle, 160),
      project_description: sanitizePlainText(parsed.data.projectDescription, 4000),
      expected_deliverables: sanitizePlainText(parsed.data.expectedDeliverables, 2000),
      budget_range: sanitizePlainText(parsed.data.budgetRange, 80),
      expected_timeline: sanitizePlainText(parsed.data.expectedTimeline, 80),
      admin_notes: parsed.data.referenceNotes
        ? `Client ref: ${sanitizePlainText(parsed.data.referenceNotes, 500)}`
        : null,
      status: 'received',
    })
    .select('id')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (adminDb) {
    const { data: admins } = await adminDb
      .from('profiles')
      .select('id')
      .eq('role', 'admin')
      .eq('account_status', 'active');

    if (admins && admins.length > 0) {
      await adminDb.from('notifications').insert(
        admins.map((a) => ({
          user_id: a.id,
          category: 'project',
          title: `New Service Enquiry: ${sanitizePlainText(parsed.data.projectTitle, 80)}`,
          body: `${sanitizePlainText(parsed.data.companyName, 80)} submitted a new project enquiry.`,
          link_url: '/admin',
        }))
      );
    }
  }

  await logAuditEvent({
    actorId: ctx.userId,
    actorRole: ctx.role ?? 'visitor',
    action: 'service.enquiry_submitted',
    entityType: 'service_enquiry',
    entityId: inserted?.id ?? null,
    metadata: { department: parsed.data.serviceDepartmentSlug },
  });

  return NextResponse.json({ ok: true, id: inserted?.id });
}
