import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';

export interface AuditLogInput {
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}

export async function logAuditEvent(input: AuditLogInput): Promise<void> {
  try {
    const adminClient = createAdminSupabaseClient();
    const client = adminClient ?? (await createServerSupabaseClient());
    if (!client) return;

    await client.from('audit_logs').insert({
      actor_id: input.actorId ?? null,
      actor_role: input.actorRole ?? null,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      metadata: input.metadata ?? {},
      ip_address: input.ipAddress ?? null,
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit event:', err);
  }
}
