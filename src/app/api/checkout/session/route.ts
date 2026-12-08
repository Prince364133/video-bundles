import { NextResponse } from "next/server";
import { getDisabledCommerceResponsePayload } from "@/lib/commerce-lock";
import { recordAuditEvent } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function POST() {
  await recordAuditEvent({
    actorId: "public",
    actorRole: "PUBLIC",
    action: "COMMERCE_ENDPOINT_BLOCKED",
    targetType: "COMMERCE",
    targetId: "/api/checkout/session",
    reason: "Blocked attempt against disabled checkout endpoint",
  });

  return NextResponse.json(getDisabledCommerceResponsePayload(), {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}
