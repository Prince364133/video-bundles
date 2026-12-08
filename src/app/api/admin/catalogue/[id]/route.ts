import { NextResponse } from "next/server";
import { getCurrentAdminSession, hasRequiredRole } from "@/lib/auth";
import { canApproveCatalogueRecord } from "@/lib/catalogue-governance";
import { recordAuditEvent } from "@/lib/server/audit";
import { runStoreTransaction } from "@/lib/server/store";
import {
  VALID_AGE_STATUSES,
  VALID_CONSENT_STATUSES,
  VALID_HOSTING_STATUSES,
  VALID_LEGAL_STATUSES,
  VALID_RIGHTS_STATUSES,
} from "@/lib/validation";
import type {
  AgeVerificationStatus,
  CatalogueRecord,
  ConsentDocStatus,
  HostingApprovalStatus,
  LegalReviewStatus,
  RightsDocStatus,
} from "@/types/catalogue";

export const dynamic = "force-dynamic";

export async function PATCH(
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

  if (
    !hasRequiredRole(session, ["ADMIN", "LEGAL_REVIEWER", "CATALOGUE_EDITOR"])
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: `Role ${session.role} has read-only access.`,
      },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  if (
    body.publicationStatus !== undefined ||
    body.removalStatus !== undefined
  ) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Publication and removal transitions must go through /api/admin/catalogue/[id]/transition with an audit reason.",
      },
      { status: 400 },
    );
  }

  const complianceFieldsRequested =
    body.rightsDocumentationStatus !== undefined ||
    body.performerAgeVerificationStatus !== undefined ||
    body.consentDocumentStatus !== undefined ||
    body.legalReviewStatus !== undefined ||
    body.hostingProviderApprovalStatus !== undefined ||
    body.approvedTerritories !== undefined ||
    body.restrictedEvidenceRef !== undefined;

  if (
    complianceFieldsRequested &&
    !hasRequiredRole(session, ["ADMIN", "LEGAL_REVIEWER"])
  ) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Only ADMIN or LEGAL_REVIEWER roles may modify rights, age verification, consent, legal, territory, or hosting approval status.",
      },
      { status: 403 },
    );
  }

  let notFound = false;
  let invalidError: string | null = null;
  let prevState = "";
  let nextState = "";
  let updatedRecord: CatalogueRecord | null = null;

  await runStoreTransaction((state) => {
    const idx = state.catalogue.findIndex((item) => item.id === id);
    if (idx === -1) {
      notFound = true;
      return;
    }

    const current = state.catalogue[idx];
    prevState = current.publicationStatus;
    const next: CatalogueRecord = { ...current };

    if (typeof body.internalTitle === "string") {
      const val = body.internalTitle.trim();
      if (val.length < 3 || val.length > 140) {
        invalidError = "Internal title must be 3 to 140 characters.";
        return;
      }
      next.internalTitle = val;
    }
    if (typeof body.publicTitle === "string") {
      const val = body.publicTitle.trim();
      if (val.length < 3 || val.length > 140) {
        invalidError = "Public title must be 3 to 140 characters.";
        return;
      }
      next.publicTitle = val;
    }
    if (typeof body.description === "string") {
      const val = body.description.trim();
      if (val.length < 15 || val.length > 1500) {
        invalidError = "Description must be 15 to 1,500 characters.";
        return;
      }
      next.description = val;
    }
    if (typeof body.contentSource === "string") {
      const val = body.contentSource.trim();
      if (val.length < 2 || val.length > 160) {
        invalidError = "Content source must be 2 to 160 characters.";
        return;
      }
      next.contentSource = val;
    }

    if (body.rightsDocumentationStatus !== undefined) {
      const val = String(body.rightsDocumentationStatus) as RightsDocStatus;
      if (!VALID_RIGHTS_STATUSES.has(val)) {
        invalidError = "Invalid rightsDocumentationStatus.";
        return;
      }
      next.rightsDocumentationStatus = val;
    }
    if (body.performerAgeVerificationStatus !== undefined) {
      const val = String(
        body.performerAgeVerificationStatus,
      ) as AgeVerificationStatus;
      if (!VALID_AGE_STATUSES.has(val)) {
        invalidError = "Invalid performerAgeVerificationStatus.";
        return;
      }
      next.performerAgeVerificationStatus = val;
    }
    if (body.consentDocumentStatus !== undefined) {
      const val = String(body.consentDocumentStatus) as ConsentDocStatus;
      if (!VALID_CONSENT_STATUSES.has(val)) {
        invalidError = "Invalid consentDocumentStatus.";
        return;
      }
      next.consentDocumentStatus = val;
    }
    if (body.legalReviewStatus !== undefined) {
      const val = String(body.legalReviewStatus) as LegalReviewStatus;
      if (!VALID_LEGAL_STATUSES.has(val)) {
        invalidError = "Invalid legalReviewStatus.";
        return;
      }
      next.legalReviewStatus = val;
    }
    if (body.hostingProviderApprovalStatus !== undefined) {
      const val = String(
        body.hostingProviderApprovalStatus,
      ) as HostingApprovalStatus;
      if (!VALID_HOSTING_STATUSES.has(val)) {
        invalidError = "Invalid hostingProviderApprovalStatus.";
        return;
      }
      next.hostingProviderApprovalStatus = val;
    }
    if (body.approvedTerritories !== undefined) {
      const rawArr = Array.isArray(body.approvedTerritories)
        ? body.approvedTerritories
        : typeof body.approvedTerritories === "string"
          ? body.approvedTerritories.split(",")
          : [];
      next.approvedTerritories = Array.from(
        new Set(
          rawArr
            .map((t) => String(t).trim().toUpperCase())
            .filter((t) => /^[A-Z]{2,6}$/.test(t)),
        ),
      );
    }
    if (body.restrictedEvidenceRef !== undefined) {
      next.restrictedEvidenceRef =
        typeof body.restrictedEvidenceRef === "string" &&
        body.restrictedEvidenceRef.trim().length > 0
          ? body.restrictedEvidenceRef.trim().slice(0, 80)
          : null;
    }

    // Never allow an APPROVED record to keep APPROVED status if compliance flags degrade.
    if (
      next.publicationStatus === "APPROVED" &&
      !canApproveCatalogueRecord(next)
    ) {
      next.publicationStatus = "UNDER_REVIEW";
      next.lastReviewNote =
        "Automatically returned to UNDER_REVIEW because a compliance check is no longer satisfied.";
    }

    next.updatedAt = new Date().toISOString();
    next.updatedBy = session.userId;
    nextState = next.publicationStatus;

    state.catalogue[idx] = next;
    updatedRecord = next;
  });

  if (notFound) {
    return NextResponse.json(
      { ok: false, error: "Catalogue record not found." },
      { status: 404 },
    );
  }
  if (invalidError || !updatedRecord) {
    return NextResponse.json(
      { ok: false, error: invalidError ?? "Invalid update payload." },
      { status: 400 },
    );
  }

  await recordAuditEvent({
    actorId: session.userId,
    actorRole: session.role,
    action: "CATALOGUE_UPDATE",
    targetType: "CATALOGUE",
    targetId: id,
    previousState: prevState,
    nextState,
    reason: complianceFieldsRequested
      ? "Updated compliance verification statuses"
      : "Updated editorial metadata",
  });

  return NextResponse.json(
    { ok: true, item: updatedRecord },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
