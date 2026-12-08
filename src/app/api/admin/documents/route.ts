import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdminSession, hasRequiredRole } from "@/lib/auth";
import { recordAuditEvent } from "@/lib/server/audit";
import { runStoreTransaction } from "@/lib/server/store";
import type { RestrictedDocType, RestrictedDocumentRecord } from "@/types/catalogue";

export const dynamic = "force-dynamic";

const VALID_DOC_TYPES = new Set<RestrictedDocType>([
  "RIGHTS_LICENSE",
  "AGE_VERIFICATION_REF",
  "CONSENT_RECORD",
  "LEGAL_MEMO",
  "PROVIDER_LETTER",
]);

export async function POST(request: Request) {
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
          "Only ADMIN or LEGAL_REVIEWER roles can register restricted compliance references.",
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: {
    contentId?: string;
    docType?: string;
    referenceCode?: string;
    summary?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const contentId = String(body.contentId ?? "").trim();
  const docType = String(body.docType ?? "") as RestrictedDocType;
  const referenceCode = String(body.referenceCode ?? "").trim();
  const summary = String(body.summary ?? "").trim();

  if (!contentId || !VALID_DOC_TYPES.has(docType) || referenceCode.length < 3 || summary.length < 10) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Provide contentId, valid docType, referenceCode (>= 3 chars), and summary (>= 10 chars).",
      },
      { status: 400 },
    );
  }

  const doc: RestrictedDocumentRecord = {
    id: `DOC-${randomUUID().slice(0, 8).toUpperCase()}`,
    contentId,
    docType,
    referenceCode: referenceCode.slice(0, 80),
    summary: summary.slice(0, 600),
    verifiedBy: session.userId,
    createdAt: new Date().toISOString(),
  };

  await runStoreTransaction((state) => {
    state.restrictedDocs.unshift(doc);
  });

  await recordAuditEvent({
    actorId: session.userId,
    actorRole: session.role,
    action: "RESTRICTED_DOC_CREATE",
    targetType: "RESTRICTED_DOC",
    targetId: doc.id,
    reason: `Registered ${doc.docType} reference for ${doc.contentId}`,
  });

  return NextResponse.json(
    { ok: true, document: doc },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
