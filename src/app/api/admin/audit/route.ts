import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/auth";
import { listAuditEvents } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { ok: true, events: listAuditEvents(150) },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
