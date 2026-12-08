import { NextResponse } from "next/server";
import { getCurrentAdminSession, hasRequiredRole } from "@/lib/auth";
import { recordAuditEvent } from "@/lib/server/audit";
import { readStoreSnapshot } from "@/lib/server/store";

export const dynamic = "force-dynamic";

/**
 * Restricted compliance document reference endpoint.
 * Sensitive documentation references are NEVER stored in public/ and NEVER
 * exposed without authenticated ADMIN or LEGAL_REVIEWER authorization.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ docId: string }> },
) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!hasRequiredRole(session, ["ADMIN", "LEGAL_REVIEWER"])) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Restricted compliance documents are accessible only to ADMIN and LEGAL_REVIEWER roles.",
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { docId } = await context.params;
  const snapshot = readStoreSnapshot();
  const doc = snapshot.restrictedDocs.find((item) => item.id === docId);

  if (!doc) {
    return NextResponse.json(
      { ok: false, error: "Restricted document record not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  await recordAuditEvent({
    actorId: session.userId,
    actorRole: session.role,
    action: "RESTRICTED_DOC_READ",
    targetType: "RESTRICTED_DOC",
    targetId: doc.id,
    reason: `Accessed restricted compliance reference for ${doc.contentId}`,
  });

  return NextResponse.json(
    { ok: true, document: doc },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
