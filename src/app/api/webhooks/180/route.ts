import { NextResponse } from "next/server";
import { getDisabledCommerceResponsePayload } from "@/lib/commerce-lock";
import { recordAuditEvent } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function POST() {
  await recordAuditEvent({
    actorId: "webhook",
    actorRole: "SYSTEM",
    action: "COMMERCE_ENDPOINT_BLOCKED",
    targetType: "COMMERCE",
    targetId: "/api/webhooks/180",
    reason: "Blocked webhook call while payment integrations are disabled",
  });

  return NextResponse.json(getDisabledCommerceResponsePayload(), {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}
