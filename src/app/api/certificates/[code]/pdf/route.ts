import { NextResponse } from 'next/server';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { buildCertificatePdf } from '@/lib/achievements/pdf';

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const cleanCode = code.trim().toUpperCase();
  if (!/^LYC-\d{4}-[A-Z0-9]{4,16}$/.test(cleanCode)) {
    return NextResponse.json({ error: 'Invalid certificate code format.' }, { status: 400 });
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required to download certificate PDF.' }, { status: 401 });
  }

  const adminDb = createAdminSupabaseClient();
  const db = adminDb ?? (await createServerSupabaseClient());
  if (!db) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { data: cert, error } = await db
    .from('certificates')
    .select('*')
    .eq('certificate_code', cleanCode)
    .maybeSingle();

  if (error || !cert) {
    return NextResponse.json({ error: 'Certificate not found.' }, { status: 404 });
  }

  if (cert.user_id !== ctx.userId && ctx.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  if (cert.verification_status !== 'valid') {
    return NextResponse.json({ error: 'This certificate has been revoked.' }, { status: 403 });
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const pdfBuffer = buildCertificatePdf({
    certificateCode: cert.certificate_code,
    recipientName: cert.recipient_name,
    title: cert.title,
    description: cert.description,
    issuedAt: cert.issued_at,
    issuedByName: cert.issued_by_name || 'LYCANOR Administration',
    verifyUrl: `${appUrl}/verify/${cert.certificate_code}`,
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="LYCANOR-Certificate-${cleanCode}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
