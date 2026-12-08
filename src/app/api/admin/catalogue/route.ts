import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdminSession, hasRequiredRole } from "@/lib/auth";
import { createDraftCatalogueRecord } from "@/lib/catalogue-governance";
import { recordAuditEvent } from "@/lib/server/audit";
import { checkRateLimit, extractClientKey } from "@/lib/server/rate-limit";
import { readStoreSnapshot, runStoreTransaction } from "@/lib/server/store";
import { validateCreateCataloguePayload } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const snapshot = readStoreSnapshot();
  return NextResponse.json(
    {
      ok: true,
      items: snapshot.catalogue,
      auditEvents: snapshot.auditEvents.slice(0, 50),
      restrictedDocs: hasRequiredRole(session, ["ADMIN", "LEGAL_REVIEWER"])
        ? snapshot.restrictedDocs
        : [],
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!hasRequiredRole(session, ["ADMIN", "CATALOGUE_EDITOR"])) {
    return NextResponse.json(
      {
        ok: false,
        error: `Role ${session.role} is not permitted to create catalogue records.`,
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const rate = checkRateLimit(
    extractClientKey(request, "admin-create"),
    30,
    60 * 1000,
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded." },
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

  const validation = validateCreateCataloguePayload(body);
  if (!validation.valid || !validation.data) {
    return NextResponse.json(
      { ok: false, error: validation.error ?? "Invalid catalogue payload." },
      { status: 400 },
    );
  }

  const validated = validation.data;
  const generatedId = `CR-${randomUUID().slice(0, 4).toUpperCase()}`;

  const created = await runStoreTransaction((state) => {
    const slugConflict = state.catalogue.some(
      (item) => item.slug === validated.slug,
    );
    const uniqueSlug = slugConflict
      ? `${validated.slug}-${generatedId.toLowerCase()}`
      : validated.slug;

    // Strictly defaults every new record to DRAFT regardless of caller payload.
    const record = createDraftCatalogueRecord({
      id: generatedId,
      slug: uniqueSlug,
      internalTitle: validated.internalTitle,
      publicTitle: validated.publicTitle,
      description: validated.description,
      categoryId: validated.categoryId,
      contentSource: validated.contentSource,
      language: validated.language,
      durationLabel: validated.durationLabel,
      contentDescriptor: validated.contentDescriptor,
      approvedTerritories: validated.approvedTerritories,
      actorId: session.userId,
    });

    state.catalogue.unshift(record);
    return record;
  });

  await recordAuditEvent({
    actorId: session.userId,
    actorRole: session.role,
    action: "CATALOGUE_CREATE",
    targetType: "CATALOGUE",
    targetId: created.id,
    previousState: null,
    nextState: created.publicationStatus,
    reason: "Created new catalogue record in default DRAFT state",
  });

  return NextResponse.json(
    { ok: true, item: created },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
