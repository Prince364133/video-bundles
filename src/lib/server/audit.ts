import "server-only";
import { randomUUID } from "node:crypto";
import { readStoreSnapshot, runStoreTransaction } from "@/lib/server/store";
import type { AdminRole, AuditAction, AuditEvent } from "@/types/catalogue";

export interface RecordAuditInput {
  actorId: string;
  actorRole: AdminRole | "PUBLIC" | "SYSTEM";
  action: AuditAction;
  targetType: AuditEvent["targetType"];
  targetId: string;
  previousState?: string | null;
  nextState?: string | null;
  reason: string;
  metadata?: Record<string, string | number | boolean>;
}

const REDACTED_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "secret",
  "cookie",
  "authorization",
]);

function sanitizeMetadata(
  raw?: Record<string, string | number | boolean>,
): Record<string, string | number | boolean> | undefined {
  if (!raw) return undefined;
  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (REDACTED_KEYS.has(key.toLowerCase())) {
      cleaned[key] = "[REDACTED]";
    } else {
      cleaned[key] = val;
    }
  }
  return cleaned;
}

export async function recordAuditEvent(
  input: RecordAuditInput,
): Promise<AuditEvent> {
  const event: AuditEvent = {
    id: `AUD-${randomUUID().slice(0, 8).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    actorId: input.actorId,
    actorRole: input.actorRole,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId,
    previousState: input.previousState ?? null,
    nextState: input.nextState ?? null,
    reason: input.reason.trim().slice(0, 400),
    metadata: sanitizeMetadata(input.metadata),
  };

  await runStoreTransaction((state) => {
    state.auditEvents.unshift(event);
    if (state.auditEvents.length > 500) {
      state.auditEvents.length = 500;
    }
  });

  return event;
}

export function listAuditEvents(limit = 100): AuditEvent[] {
  const snapshot = readStoreSnapshot();
  return snapshot.auditEvents.slice(0, Math.max(1, Math.min(limit, 500)));
}
