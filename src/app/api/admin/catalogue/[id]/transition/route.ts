import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/auth";
import { evaluateCatalogueTransition } from "@/lib/catalogue-governance";
import { recordAuditEvent } from "@/lib/server/audit";
import { runStoreTransaction } from "@/lib/server/store";
import {
  PUBLICATION_STATUSES,
  type CatalogueRecord,
  type PublicationStatus,
} from "@/types/catalogue";

export const dynamic = "force-dynamic";

const VALID_STATUS_SET = new Set<string>(PUBLICATION_STATUSES);

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { id } = await context.params;
  let body: { nextStatus?: string; reason?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const rawNextStatus = String(body.nextStatus ?? "").trim();
  const reason = String(body.reason ?? "").trim();

  if (!VALID_STATUS_SET.has(rawNextStatus)) {
    return NextResponse.json(
      { ok: false, error: "Unsupported target publication status." },
      { status: 400 },
    );
  }

  const targetStatus = rawNextStatus as PublicationStatus;

  let foundRecord: CatalogueRecord | null = null;
  let evaluationResult: ReturnType<typeof evaluateCatalogueTransition> | null =
    null;

  await runStoreTransaction((state) => {
    const idx = state.catalogue.findIndex((item) => item.id === id);
    if (idx === -1) {
      return;
    }

    const current = state.catalogue[idx];
    foundRecord = current;
    const evaluation = evaluateCatalogueTransition(
      current,
      targetStatus,
      session.role,
      reason,
    );
    evaluationResult = evaluation;

    if (!evaluation.allowed) {
      return;
    }

    state.catalogue[idx] = {
      ...current,
      publicationStatus: evaluation.nextStatus,
      removalStatus: evaluation.nextRemovalStatus,
      lastReviewNote: reason,
      updatedAt: new Date().toISOString(),
      updatedBy: session.userId,
    };
    foundRecord = state.catalogue[idx];
  });

  if (!foundRecord || !evaluationResult) {
    return NextResponse.json(
      { ok: false, error: "Catalogue record not found." },
      { status: 404 },
    );
  }

  const recordSnapshot = foundRecord as CatalogueRecord;
  const evalSnapshot = evaluationResult as ReturnType<
    typeof evaluateCatalogueTransition
  >;

  if (!evalSnapshot.allowed) {
    await recordAuditEvent({
      actorId: session.userId,
      actorRole: session.role,
      action: "CATALOGUE_TRANSITION_BLOCKED",
      targetType: "CATALOGUE",
      targetId: id,
      previousState: recordSnapshot.publicationStatus,
      nextState: targetStatus,
      reason: evalSnapshot.error,
    });

    return NextResponse.json(
      {
        ok: false,
        error: evalSnapshot.error,
        missingRequirements: evalSnapshot.missingRequirements,
      },
      { status: evalSnapshot.statusCode, headers: { "Cache-Control": "no-store" } },
    );
  }

  await recordAuditEvent({
    actorId: session.userId,
    actorRole: session.role,
    action: "CATALOGUE_TRANSITION",
    targetType: "CATALOGUE",
    targetId: id,
    previousState: null,
    nextState: evalSnapshot.nextStatus,
    reason,
    metadata: {
      removalStatus: evalSnapshot.nextRemovalStatus,
    },
  });

  return NextResponse.json(
    { ok: true, item: recordSnapshot },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
