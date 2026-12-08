import { describe, expect, it } from "vitest";
import { initialCatalogueRecords } from "@/data/catalogue";
import {
  canApproveCatalogueRecord,
  canExposeMediaPlayback,
  createDraftCatalogueRecord,
  evaluateCatalogueTransition,
  getMissingApprovalRequirements,
  isRecordPublishable,
  PLATFORM_COMMERCE_AND_PUBLISHING_ENABLED,
} from "@/lib/catalogue-governance";
import type { CatalogueRecord } from "@/types/catalogue";

function makeFullyVerifiedRecord(
  overrides: Partial<CatalogueRecord> = {},
): CatalogueRecord {
  return {
    id: "CR-TEST",
    slug: "cr-test",
    internalTitle: "Verified Non-Explicit Sample",
    publicTitle: "Verified Non-Explicit Sample",
    description: "A fully reviewed non-explicit editorial record for testing.",
    categoryId: "romantic-narratives",
    contentSource: "Test Licensed Studio",
    durationLabel: "10 min",
    language: "English",
    contentDescriptor: "Non-explicit drama",
    placeholderImageSrc: "/images/editorial/hero-crimson-romance.jpg",
    placeholderImageAlt: "Editorial candlelit table",
    isPlaceholderPreview: true,
    rightsDocumentationStatus: "VERIFIED",
    performerAgeVerificationStatus: "VERIFIED",
    consentDocumentStatus: "VERIFIED",
    legalReviewStatus: "CLEARED",
    approvedTerritories: ["IN"],
    hostingProviderApprovalStatus: "APPROVED",
    publicationStatus: "PROVIDER_REVIEW",
    removalStatus: "ACTIVE",
    restrictedEvidenceRef: "DOC-TEST-1",
    lastReviewNote: "Ready for final check",
    createdAt: "2026-12-08T10:00:00.000Z",
    updatedAt: "2026-12-08T10:00:00.000Z",
    updatedBy: "legal-1",
    ...overrides,
  };
}

describe("Catalogue governance & non-bypassable approval rules", () => {
  it("defaults every seeded record to unpublished and non-playable", () => {
    expect(PLATFORM_COMMERCE_AND_PUBLISHING_ENABLED).toBe(false);
    for (const item of initialCatalogueRecords) {
      expect(item.publicationStatus).not.toBe("APPROVED");
      expect(isRecordPublishable(item)).toBe(false);
      expect(canExposeMediaPlayback(item)).toBe(false);
      expect(item.isPlaceholderPreview).toBe(true);
    }
  });

  it("strictly initializes every new record in DRAFT and ACTIVE removal state", () => {
    const created = createDraftCatalogueRecord({
      id: "CR-9001",
      slug: "evening-conversation",
      internalTitle: "Evening Conversation",
      publicTitle: "Evening Conversation",
      description: "Restrained romantic short reflection template.",
      categoryId: "meaningful-conversations",
      contentSource: "Editorial Desk",
      actorId: "editor-1",
    });

    expect(created.publicationStatus).toBe("DRAFT");
    expect(created.removalStatus).toBe("ACTIVE");
    expect(created.rightsDocumentationStatus).toBe("NOT_SUBMITTED");
    expect(created.performerAgeVerificationStatus).toBe("NOT_VERIFIED");
    expect(created.consentDocumentStatus).toBe("NOT_SUBMITTED");
    expect(created.legalReviewStatus).toBe("NOT_REVIEWED");
    expect(created.hostingProviderApprovalStatus).toBe("NOT_REQUESTED");
    expect(created.approvedTerritories).toEqual([]);
    expect(isRecordPublishable(created)).toBe(false);
  });

  it("blocks ADMIN from approving any record missing mandatory legal, rights, age, consent, territory, or hosting checks", () => {
    const cases: Array<Partial<CatalogueRecord>> = [
      { rightsDocumentationStatus: "PENDING_REVIEW" },
      { performerAgeVerificationStatus: "NOT_VERIFIED" },
      { consentDocumentStatus: "REVOKED" },
      { legalReviewStatus: "IN_REVIEW" },
      { approvedTerritories: [] },
      { hostingProviderApprovalStatus: "PENDING" },
      { removalStatus: "SUSPENDED" },
    ];

    for (const badOverride of cases) {
      const candidate = makeFullyVerifiedRecord(badOverride);
      expect(canApproveCatalogueRecord(candidate)).toBe(false);
      expect(getMissingApprovalRequirements(candidate).length).toBeGreaterThan(0);

      const transition = evaluateCatalogueTransition(
        candidate,
        "APPROVED",
        "ADMIN",
        "Attempting administrative approval override",
      );
      expect(transition.allowed).toBe(false);
      if (!transition.allowed) {
        expect(transition.statusCode).toBe(422);
        expect(transition.missingRequirements?.length).toBeGreaterThan(0);
      }
    }
  });

  it("permits APPROVED transition only through PROVIDER_REVIEW by ADMIN when all 7 checks pass, while keeping platform playback disabled", () => {
    const ready = makeFullyVerifiedRecord();
    expect(canApproveCatalogueRecord(ready)).toBe(true);

    const editorAttempt = evaluateCatalogueTransition(
      ready,
      "APPROVED",
      "CATALOGUE_EDITOR",
      "Editor trying to approve",
    );
    expect(editorAttempt.allowed).toBe(false);
    if (!editorAttempt.allowed) {
      expect(editorAttempt.statusCode).toBe(403);
    }

    const reviewerAttempt = evaluateCatalogueTransition(
      ready,
      "APPROVED",
      "LEGAL_REVIEWER",
      "Legal reviewer trying final approval",
    );
    expect(reviewerAttempt.allowed).toBe(false);
    if (!reviewerAttempt.allowed) {
      expect(reviewerAttempt.statusCode).toBe(403);
    }

    const adminAttempt = evaluateCatalogueTransition(
      ready,
      "APPROVED",
      "ADMIN",
      "All rights, age, consent, legal, territory, and hosting letters verified",
    );
    expect(adminAttempt).toEqual({
      allowed: true,
      nextStatus: "APPROVED",
      nextRemovalStatus: "ACTIVE",
    });

    const approvedRecord = makeFullyVerifiedRecord({
      publicationStatus: "APPROVED",
    });
    expect(isRecordPublishable(approvedRecord)).toBe(true);
    expect(canExposeMediaPlayback(approvedRecord)).toBe(false);
  });

  it("enforces mandatory audit reason and removal state synchronization on SUSPENDED and REMOVED", () => {
    const active = makeFullyVerifiedRecord({ publicationStatus: "APPROVED" });

    const shortReason = evaluateCatalogueTransition(
      active,
      "SUSPENDED",
      "LEGAL_REVIEWER",
      "hold",
    );
    expect(shortReason.allowed).toBe(false);

    const suspendResult = evaluateCatalogueTransition(
      active,
      "SUSPENDED",
      "LEGAL_REVIEWER",
      "Temporarily suspended pending rights clarification notice",
    );
    expect(suspendResult).toEqual({
      allowed: true,
      nextStatus: "SUSPENDED",
      nextRemovalStatus: "SUSPENDED",
    });

    const removeResult = evaluateCatalogueTransition(
      active,
      "REMOVED",
      "ADMIN",
      "Permanently removed following takedown notice",
    );
    expect(removeResult).toEqual({
      allowed: true,
      nextStatus: "REMOVED",
      nextRemovalStatus: "REMOVED",
    });
  });
});
