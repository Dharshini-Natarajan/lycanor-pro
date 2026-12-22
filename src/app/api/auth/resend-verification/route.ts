import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';

const resendSchema = z.object({
  email: z.string().email(),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'auth:resend'), 4, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Please wait before requesting another verification email.' },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  const parsed = resendSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase unavailable.' }, { status: 503 });
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${appUrl}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, message: 'Verification email sent.' });
}
