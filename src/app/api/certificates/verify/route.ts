import { NextResponse } from 'next/server';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawCode = (searchParams.get('code') || '').trim().toUpperCase();

  if (!rawCode || !/^LYC-\d{4}-[A-Z0-9]{4,16}$/.test(rawCode)) {
    return NextResponse.json(
      {
        found: false,
        valid: false,
        error: 'Enter a valid LYCANOR certificate ID (for example: LYC-2026-A1B2C3D4).',
      },
      { status: 400 }
    );
  }

  const adminDb = createAdminSupabaseClient();
  const db = adminDb ?? (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json({ error: 'Verification service unavailable.' }, { status: 503 });
  }

  // Only select non-sensitive verification attributes; never expose private contact PII
  const { data: cert, error } = await db
    .from('certificates')
    .select(
      'certificate_code, recipient_name, title, achievement_type, description, issued_at, issued_by_name, verification_status'
    )
    .eq('certificate_code', rawCode)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      {
        found: false,
        valid: false,
        error:
          error.code === '42P01'
            ? 'Certificates table missing: execute supabase/migrations/0005_core_features_upgrade.sql.'
            : 'Could not query certificate registry.',
      },
      { status: 400 }
    );
  }

  if (!cert) {
    return NextResponse.json({ found: false, valid: false, certificate: null });
  }

  return NextResponse.json({
    found: true,
    valid: cert.verification_status === 'valid',
    certificate: cert,
  });
}
