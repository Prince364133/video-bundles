/**
 * Core domain types for the Crimson Romance non-transactional preview platform,
 * compliance-gated catalogue administration, RBAC roles, restricted evidence
 * metadata, legal reporting, and audit trails.
 */

export const PUBLICATION_STATUSES = [
  "DRAFT",
  "UNDER_REVIEW",
  "LEGAL_REVIEW",
  "PROVIDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "SUSPENDED",
  "REMOVED",
] as const;

export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export type RightsDocStatus =
  | "NOT_SUBMITTED"
  | "PENDING_REVIEW"
  | "VERIFIED"
  | "EXPIRED"
  | "REJECTED";

export type AgeVerificationStatus =
  | "NOT_VERIFIED"
  | "PENDING_REVIEW"
  | "VERIFIED"
  | "FAILED";

export type ConsentDocStatus =
  | "NOT_SUBMITTED"
  | "PENDING_REVIEW"
  | "VERIFIED"
  | "REVOKED";

export type LegalReviewStatus =
  | "NOT_REVIEWED"
  | "IN_REVIEW"
  | "CLEARED"
  | "FLAGGED";

export type HostingApprovalStatus =
  | "NOT_REQUESTED"
  | "PENDING"
  | "APPROVED"
  | "DENIED";

export type RemovalStatus = "ACTIVE" | "SUSPENDED" | "REMOVED";

export type StoryCategoryId =
  | "romantic-narratives"
  | "meaningful-conversations"
  | "date-night-experiences"
  | "relationship-craft";

export interface StoryCategory {
  id: StoryCategoryId;
  order: number;
  name: string;
  shortName: string;
  description: string;
}

export interface CatalogueRecord {
  id: string;
  slug: string;
  internalTitle: string;
  publicTitle: string;
  description: string;
  categoryId: StoryCategoryId;
  contentSource: string;
  durationLabel: string;
  language: string;
  contentDescriptor: string;
  placeholderImageSrc: string;
  placeholderImageAlt: string;
  isPlaceholderPreview: boolean;
  rightsDocumentationStatus: RightsDocStatus;
  performerAgeVerificationStatus: AgeVerificationStatus;
  consentDocumentStatus: ConsentDocStatus;
  legalReviewStatus: LegalReviewStatus;
  approvedTerritories: string[];
  hostingProviderApprovalStatus: HostingApprovalStatus;
  publicationStatus: PublicationStatus;
  removalStatus: RemovalStatus;
  restrictedEvidenceRef: string | null;
  lastReviewNote: string;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export type AdminRole =
  | "ADMIN"
  | "LEGAL_REVIEWER"
  | "CATALOGUE_EDITOR"
  | "VIEWER";

export interface SessionUser {
  userId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  sessionId: string;
  issuedAt: string;
  expiresAt: string;
}

export type AuditAction =
  | "AUTH_LOGIN_SUCCESS"
  | "AUTH_LOGIN_FAILURE"
  | "AUTH_LOGOUT"
  | "CATALOGUE_CREATE"
  | "CATALOGUE_UPDATE"
  | "CATALOGUE_TRANSITION"
  | "CATALOGUE_TRANSITION_BLOCKED"
  | "RESTRICTED_DOC_CREATE"
  | "RESTRICTED_DOC_READ"
  | "LEGAL_REPORT_SUBMIT"
  | "COMMERCE_ENDPOINT_BLOCKED";

export interface AuditEvent {
  id: string;
  timestamp: string;
  actorId: string;
  actorRole: AdminRole | "PUBLIC" | "SYSTEM";
  action: AuditAction;
  targetType: "AUTH" | "CATALOGUE" | "RESTRICTED_DOC" | "LEGAL_REPORT" | "COMMERCE";
  targetId: string;
  previousState: string | null;
  nextState: string | null;
  reason: string;
  metadata?: Record<string, string | number | boolean>;
}

export type LegalReportType =
  | "COPYRIGHT"
  | "CONSENT"
  | "PRIVACY"
  | "LEGAL_TAKEDOWN"
  | "OTHER";

export interface LegalReportRecord {
  id: string;
  reportType: LegalReportType;
  targetContentId: string;
  reporterName: string;
  reporterEmail: string;
  details: string;
  status: "RECEIVED" | "UNDER_INVESTIGATION" | "RESOLVED";
  createdAt: string;
}

export type RestrictedDocType =
  | "RIGHTS_LICENSE"
  | "AGE_VERIFICATION_REF"
  | "CONSENT_RECORD"
  | "LEGAL_MEMO"
  | "PROVIDER_LETTER";

export interface RestrictedDocumentRecord {
  id: string;
  contentId: string;
  docType: RestrictedDocType;
  referenceCode: string;
  summary: string;
  verifiedBy: string;
  createdAt: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category: "platform" | "privacy" | "standards" | "legal";
}
