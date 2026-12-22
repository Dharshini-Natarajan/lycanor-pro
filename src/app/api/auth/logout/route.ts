import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { logAuditEvent } from '@/lib/security/audit';

export async function POST(req: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: true });
  }

  let allDevices = false;
  try {
    const body = (await req.json()) as { allDevices?: boolean };
    allDevices = Boolean(body?.allDevices);
  } catch {
    // Empty body allowed
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    if (allDevices) {
      await supabase
        .from('user_sessions')
        .update({ revoked_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .is('revoked_at', null);
    }

    await logAuditEvent({
      actorId: user.id,
      action: allDevices ? 'account.logout_all' : 'account.logout',
      entityType: 'session',
      entityId: user.id,
    });
  }

  await supabase.auth.signOut({ scope: allDevices ? 'global' : 'local' });
  return NextResponse.json({ ok: true });
}
