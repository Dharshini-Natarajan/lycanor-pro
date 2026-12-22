import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';
import {
  BADGE_CATALOG,
  evaluateAndAwardUserRecognition,
} from '@/lib/achievements/engine';

const createSchema = z.object({
  title: z.string().min(3).max(140),
  category: z.enum([
    'certificate',
    'hackathon',
    'project',
    'course',
    'milestone',
    'competition',
    'community',
  ]),
  issuer: z.string().max(100).optional(),
  achievedDate: z.string().optional(),
  description: z.string().min(5).max(1500),
  proofUrl: z.string().url().optional().or(z.literal('')),
  publishToFeed: z.boolean().optional(),
});

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  // Evaluate milestones & award any newly qualifying badges / certificates first
  const sync = await evaluateAndAwardUserRecognition(ctx.userId);

  const [achRes, badgesRes, certsRes] = await Promise.all([
    supabase
      .from('achievements')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('achieved_date', { ascending: false }),
    supabase
      .from('earned_badges')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('awarded_at', { ascending: false }),
    supabase
      .from('certificates')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('issued_at', { ascending: false }),
  ]);

  const earnedBadges = badgesRes.error ? [] : badgesRes.data ?? [];
  const earnedKeys = new Set((earnedBadges as { badge_key: string }[]).map((b) => b.badge_key));
  const lockedBadges = BADGE_CATALOG.filter((b) => !earnedKeys.has(b.key));

  return NextResponse.json({
    achievements: achRes.data ?? [],
    earnedBadges,
    lockedBadges,
    certificates: certsRes.error ? [] : certsRes.data ?? [],
    metrics: sync.metrics,
    newlyUnlocked: [...sync.newlyAwardedBadges, ...sync.newlyIssuedCertificates],
    migrationRequired: badgesRes.error?.code === '42P01' || certsRes.error?.code === '42P01',
  });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid achievement payload.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const d = parsed.data;
  const { data: ach, error } = await supabase
    .from('achievements')
    .insert({
      user_id: ctx.userId,
      title: sanitizePlainText(d.title, 140),
      category: d.category,
      issuer: d.issuer ? sanitizePlainText(d.issuer, 100) : null,
      achieved_date: d.achievedDate || new Date().toISOString().slice(0, 10),
      description: sanitizePlainText(d.description, 1500),
      proof_url: d.proofUrl || null,
      is_published_to_feed: Boolean(d.publishToFeed),
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (d.publishToFeed) {
    await supabase.from('posts').insert({
      author_id: ctx.userId,
      post_type: 'achievement',
      caption: `Achievement unlocked: ${sanitizePlainText(d.title, 140)}\n\n${sanitizePlainText(
        d.description,
        1000
      )}`,
      hashtags: ['achievement', d.category],
      visibility: 'public',
    });
  }

  await evaluateAndAwardUserRecognition(ctx.userId);

  return NextResponse.json({ ok: true, achievement: ach });
}

export async function DELETE(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing ID.' }, { status: 400 });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const { error } = await supabase
    .from('achievements')
    .delete()
    .eq('id', id)
    .eq('user_id', ctx.userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
