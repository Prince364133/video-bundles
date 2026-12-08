import type {
  AdminRole,
  AgeVerificationStatus,
  CatalogueRecord,
  ConsentDocStatus,
  HostingApprovalStatus,
  LegalReviewStatus,
  PublicationStatus,
  RemovalStatus,
  RightsDocStatus,
  StoryCategoryId,
} from "@/types/catalogue";

/**
 * Platform-wide fail-closed publishing & commerce guard.
 * Even if an item reaches APPROVED in administrative review, public video
 * playback and checkout stay disabled until written provider & legal sign-offs
 * are documented in code/configuration review.
 */
export const PLATFORM_COMMERCE_AND_PUBLISHING_ENABLED = false as const;

export const DEFAULT_PUBLICATION_STATUS: PublicationStatus = "DRAFT";
export const DEFAULT_REMOVAL_STATUS: RemovalStatus = "ACTIVE";

export interface CreateCatalogueInput {
  id: string;
  slug: string;
  internalTitle: string;
  publicTitle: string;
  description: string;
  categoryId: StoryCategoryId;
  contentSource: string;
  durationLabel?: string;
  language?: string;
  contentDescriptor?: string;
  placeholderImageSrc?: string;
  placeholderImageAlt?: string;
  approvedTerritories?: string[];
  rightsDocumentationStatus?: RightsDocStatus;
  performerAgeVerificationStatus?: AgeVerificationStatus;
  consentDocumentStatus?: ConsentDocStatus;
  legalReviewStatus?: LegalReviewStatus;
  hostingProviderApprovalStatus?: HostingApprovalStatus;
  restrictedEvidenceRef?: string | null;
  actorId: string;
}

/**
 * Forces every newly created catalogue item to start in DRAFT with ACTIVE removal state,
 * preventing pre-approved creation regardless of caller input.
 */
export function createDraftCatalogueRecord(
  input: CreateCatalogueInput,
  nowIso = new Date().toISOString(),
): CatalogueRecord {
  return {
    id: input.id.trim(),
    slug: input.slug.trim(),
    internalTitle: input.internalTitle.trim(),
    publicTitle: input.publicTitle.trim(),
    description: input.description.trim(),
    categoryId: input.categoryId,
    contentSource: input.contentSource.trim(),
    durationLabel: (input.durationLabel ?? "Preview placeholder").trim(),
    language: (input.language ?? "English").trim(),
    contentDescriptor: (
      input.contentDescriptor ?? "Non-explicit editorial preview"
    ).trim(),
    placeholderImageSrc:
      input.placeholderImageSrc ??
      "/images/editorial/editorial-connection-hands.jpg",
    placeholderImageAlt:
      input.placeholderImageAlt ??
      `${input.publicTitle.trim()} — licensed non-explicit editorial preview image`,
    isPlaceholderPreview: true,
    rightsDocumentationStatus:
      input.rightsDocumentationStatus ?? "NOT_SUBMITTED",
    performerAgeVerificationStatus:
      input.performerAgeVerificationStatus ?? "NOT_VERIFIED",
    consentDocumentStatus: input.consentDocumentStatus ?? "NOT_SUBMITTED",
    legalReviewStatus: input.legalReviewStatus ?? "NOT_REVIEWED",
    approvedTerritories: Array.from(
      new Set(
        (input.approvedTerritories ?? [])
          .map((t) => t.trim().toUpperCase())
          .filter(Boolean),
      ),
    ),
    hostingProviderApprovalStatus:
      input.hostingProviderApprovalStatus ?? "NOT_REQUESTED",
    publicationStatus: DEFAULT_PUBLICATION_STATUS,
    removalStatus: DEFAULT_REMOVAL_STATUS,
    restrictedEvidenceRef: input.restrictedEvidenceRef ?? null,
    lastReviewNote: "Created as DRAFT awaiting rights and compliance review.",
    createdAt: nowIso,
    updatedAt: nowIso,
    updatedBy: input.actorId,
  };
}

/**
 * Returns every mandatory legal, rights, age, consent, territory, hosting,
 * and removal requirement that currently blocks APPROVED / publishable status.
 */
export function getMissingApprovalRequirements(
  record: CatalogueRecord,
): string[] {
  const missing: string[] = [];

  if (record.rightsDocumentationStatus !== "VERIFIED") {
    missing.push(
      `Rights documentation must be VERIFIED (currently ${record.rightsDocumentationStatus}).`,
    );
  }
  if (record.performerAgeVerificationStatus !== "VERIFIED") {
    missing.push(
      `Performer age verification must be VERIFIED (currently ${record.performerAgeVerificationStatus}).`,
    );
  }
  if (record.consentDocumentStatus !== "VERIFIED") {
    missing.push(
      `Informed consent documentation must be VERIFIED (currently ${record.consentDocumentStatus}).`,
    );
  }
  if (record.legalReviewStatus !== "CLEARED") {
    missing.push(
      `Legal review must be CLEARED (currently ${record.legalReviewStatus}).`,
    );
  }
  if (record.approvedTerritories.length === 0) {
    missing.push("At least one approved territory must be documented.");
  }
  if (record.hostingProviderApprovalStatus !== "APPROVED") {
    missing.push(
      `Hosting-provider written approval must be APPROVED (currently ${record.hostingProviderApprovalStatus}).`,
    );
  }
  if (record.removalStatus !== "ACTIVE") {
    missing.push(
      `Removal status must be ACTIVE (currently ${record.removalStatus}).`,
    );
  }

  return missing;
}

/**
 * Pure non-bypassable predicate: no record can be approved unless ALL 7 checks pass.
 */
export function canApproveCatalogueRecord(record: CatalogueRecord): boolean {
  return getMissingApprovalRequirements(record).length === 0;
}

/**
 * Only APPROVED records that also pass every compliance invariant and remain ACTIVE
 * can ever qualify as publishable.
 */
export function isRecordPublishable(record: CatalogueRecord): boolean {
  return (
    record.publicationStatus === "APPROVED" &&
    canApproveCatalogueRecord(record)
  );
}

/**
 * Public video/media delivery stays locked platform-wide until written provider
 * and legal approvals are documented.
 */
export function canExposeMediaPlayback(record: CatalogueRecord): boolean {
  if (!PLATFORM_COMMERCE_AND_PUBLISHING_ENABLED) {
    return false;
  }
  return isRecordPublishable(record);
}

const ALLOWED_TRANSITIONS: Record<
  PublicationStatus,
  readonly PublicationStatus[]
> = {
  DRAFT: ["UNDER_REVIEW", "REJECTED", "REMOVED"],
  UNDER_REVIEW: ["DRAFT", "LEGAL_REVIEW", "REJECTED", "SUSPENDED", "REMOVED"],
  LEGAL_REVIEW: [
    "UNDER_REVIEW",
    "PROVIDER_REVIEW",
    "REJECTED",
    "SUSPENDED",
    "REMOVED",
  ],
  PROVIDER_REVIEW: [
    "LEGAL_REVIEW",
    "APPROVED",
    "REJECTED",
    "SUSPENDED",
    "REMOVED",
  ],
  APPROVED: ["SUSPENDED", "REMOVED", "UNDER_REVIEW"],
  REJECTED: ["DRAFT", "REMOVED"],
  SUSPENDED: ["UNDER_REVIEW", "REMOVED"],
  REMOVED: [],
};

const ROLE_ALLOWED_TARGETS: Record<AdminRole, readonly PublicationStatus[]> = {
  VIEWER: [],
  CATALOGUE_EDITOR: ["DRAFT", "UNDER_REVIEW"],
  LEGAL_REVIEWER: [
    "UNDER_REVIEW",
    "LEGAL_REVIEW",
    "PROVIDER_REVIEW",
    "REJECTED",
    "SUSPENDED",
    "REMOVED",
  ],
  ADMIN: [
    "DRAFT",
    "UNDER_REVIEW",
    "LEGAL_REVIEW",
    "PROVIDER_REVIEW",
    "APPROVED",
    "REJECTED",
    "SUSPENDED",
    "REMOVED",
  ],
};

export type TransitionEvaluation =
  | {
      allowed: true;
      nextStatus: PublicationStatus;
      nextRemovalStatus: RemovalStatus;
    }
  | {
      allowed: false;
      statusCode: 403 | 422;
      error: string;
      missingRequirements?: string[];
    };

/**
 * Enforces role-based authorization, valid state-machine edges, mandatory reason
 * logging, and non-bypassable legal/rights/age/consent/hosting checks before APPROVED.
 */
export function evaluateCatalogueTransition(
  record: CatalogueRecord,
  nextStatus: PublicationStatus,
  actorRole: AdminRole,
  reason: string,
): TransitionEvaluation {
  if (!ROLE_ALLOWED_TARGETS[actorRole].includes(nextStatus)) {
    return {
      allowed: false,
      statusCode: 403,
      error: `Role ${actorRole} is not permitted to transition records to ${nextStatus}.`,
    };
  }

  const trimmedReason = reason.trim();
  if (trimmedReason.length < 8) {
    return {
      allowed: false,
      statusCode: 422,
      error:
        "Please provide an audit reason of at least 8 characters for this state change.",
    };
  }

  const validNext = ALLOWED_TRANSITIONS[record.publicationStatus];
  if (!validNext.includes(nextStatus)) {
    return {
      allowed: false,
      statusCode: 422,
      error: `Transition from ${record.publicationStatus} to ${nextStatus} is not permitted.`,
    };
  }

  if (nextStatus === "APPROVED") {
    const missing = getMissingApprovalRequirements(record);
    if (missing.length > 0) {
      return {
        allowed: false,
        statusCode: 422,
        error:
          "Cannot mark record APPROVED: mandatory legal, rights, age verification, consent, territory, or hosting-provider checks are incomplete.",
        missingRequirements: missing,
      };
    }
  }

  let nextRemovalStatus: RemovalStatus = record.removalStatus;
  if (nextStatus === "SUSPENDED") {
    nextRemovalStatus = "SUSPENDED";
  } else if (nextStatus === "REMOVED") {
    nextRemovalStatus = "REMOVED";
  } else if (nextStatus === "UNDER_REVIEW" && record.removalStatus === "SUSPENDED") {
    nextRemovalStatus = "ACTIVE";
  }

  return {
    allowed: true,
    nextStatus,
    nextRemovalStatus,
  };
}

export function getPublicationStatusMeta(status: PublicationStatus): {
  label: string;
  tone: "neutral" | "info" | "warning" | "success" | "error" | "brand";
} {
  switch (status) {
    case "DRAFT":
      return { label: "Draft", tone: "neutral" };
    case "UNDER_REVIEW":
      return { label: "Under Review", tone: "info" };
    case "LEGAL_REVIEW":
      return { label: "Legal Review", tone: "warning" };
    case "PROVIDER_REVIEW":
      return { label: "Provider Review", tone: "warning" };
    case "APPROVED":
      return { label: "Approved", tone: "success" };
    case "REJECTED":
      return { label: "Rejected", tone: "error" };
    case "SUSPENDED":
      return { label: "Suspended", tone: "error" };
    case "REMOVED":
      return { label: "Removed", tone: "error" };
  }
}
