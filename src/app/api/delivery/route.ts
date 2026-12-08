import { NextResponse } from "next/server";
import { getDisabledDeliveryResponsePayload } from "@/lib/commerce-lock";
import { recordAuditEvent } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  await recordAuditEvent({
    actorId: "public",
    actorRole: "PUBLIC",
    action: "COMMERCE_ENDPOINT_BLOCKED",
    targetType: "COMMERCE",
    targetId: "/api/delivery",
    reason: "Blocked delivery resolution while media delivery is disabled",
  });

  return NextResponse.json(getDisabledDeliveryResponsePayload(), {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}
