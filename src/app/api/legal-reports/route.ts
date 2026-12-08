import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdminSession, hasRequiredRole } from "@/lib/auth";
import { recordAuditEvent } from "@/lib/server/audit";
import { checkRateLimit, extractClientKey } from "@/lib/server/rate-limit";
import { readStoreSnapshot, runStoreTransaction } from "@/lib/server/store";
import { validateLegalReportForm } from "@/lib/validation";
import type { LegalReportRecord, LegalReportType } from "@/types/catalogue";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (!hasRequiredRole(session, ["ADMIN", "LEGAL_REVIEWER"])) {
    return NextResponse.json(
      { ok: false, error: "Restricted to ADMIN and LEGAL_REVIEWER roles." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const snapshot = readStoreSnapshot();
  return NextResponse.json(
    { ok: true, reports: snapshot.legalReports },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const rate = checkRateLimit(
    extractClientKey(request, "legal-reports"),
    5,
    15 * 60 * 1000,
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions. Please wait before retrying." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const validation = validateLegalReportForm({
    reportType: String(body.reportType ?? "") as LegalReportType | "",
    targetContentId: String(body.targetContentId ?? ""),
    reporterName: String(body.reporterName ?? ""),
    reporterEmail: String(body.reporterEmail ?? ""),
    details: String(body.details ?? ""),
  });

  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        errors: validation.errors,
        error: "Please correct the highlighted fields.",
      },
      { status: 400 },
    );
  }

  const record: LegalReportRecord = {
    id: `REP-${randomUUID().slice(0, 8).toUpperCase()}`,
    reportType: validation.normalized.reportType,
    targetContentId: validation.normalized.targetContentId,
    reporterName: validation.normalized.reporterName,
    reporterEmail: validation.normalized.reporterEmail,
    details: validation.normalized.details,
    status: "RECEIVED",
    createdAt: new Date().toISOString(),
  };

  await runStoreTransaction((state) => {
    state.legalReports.unshift(record);
  });

  await recordAuditEvent({
    actorId: "public-reporter",
    actorRole: "PUBLIC",
    action: "LEGAL_REPORT_SUBMIT",
    targetType: "LEGAL_REPORT",
    targetId: record.id,
    nextState: record.status,
    reason: `Submitted ${record.reportType} notice for ${record.targetContentId}`,
  });

  return NextResponse.json(
    { ok: true, reportId: record.id },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
