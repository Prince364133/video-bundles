import type {
  AgeVerificationStatus,
  ConsentDocStatus,
  HostingApprovalStatus,
  LegalReportType,
  LegalReviewStatus,
  RightsDocStatus,
  StoryCategoryId,
} from "@/types/catalogue";

export type InquiryReasonId =
  | "general"
  | "editorial-partnership"
  | "privacy-request"
  | "legal-takedown"
  | "support";

export interface InquiryReasonOption {
  value: InquiryReasonId;
  label: string;
}

export const INQUIRY_REASON_OPTIONS: readonly InquiryReasonOption[] = [
  { value: "general", label: "General Platform Enquiry" },
  { value: "editorial-partnership", label: "Creator / Rights Licensing Enquiry" },
  { value: "support", label: "Help & Preview Accessibility Support" },
  { value: "privacy-request", label: "Privacy or Data Request" },
  { value: "legal-takedown", label: "Legal Notice or Removal Request" },
] as const;

export interface ContactFormValues {
  fullName: string;
  email: string;
  phone: string;
  subjectReason: InquiryReasonId | "";
  message: string;
}

export type ContactFieldErrorMap = Partial<Record<keyof ContactFormValues, string>>;

export interface ContactValidationResult {
  valid: boolean;
  errors: ContactFieldErrorMap;
  normalized: {
    fullName: string;
    email: string;
    phone: string;
    subjectReason: InquiryReasonId | "";
    subjectLabel: string;
    message: string;
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_CHARS = /^[+\d()\s.-]+$/;
const VALID_REASONS = new Set<string>(
  INQUIRY_REASON_OPTIONS.map((option) => option.value),
);

export function getInquiryReasonLabel(reason: string): string {
  return (
    INQUIRY_REASON_OPTIONS.find((item) => item.value === reason)?.label ??
    "General Platform Enquiry"
  );
}

/**
 * Validates contact inquiry fields cleanly with actionable error messages.
 */
export function validateContactForm(
  values: ContactFormValues,
): ContactValidationResult {
  const fullName = values.fullName.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const subjectReason = values.subjectReason;
  const message = values.message.trim();

  const errors: ContactFieldErrorMap = {};

  if (fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  } else if (fullName.length > 100) {
    errors.fullName = "Full name must be 100 characters or fewer.";
  }

  if (email.length === 0) {
    errors.email = "Please enter your email address so we can reply.";
  } else if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email =
      "Please enter a valid email address (e.g. name@example.com).";
  }

  if (phone.length > 0) {
    const digitCount = phone.replace(/\D/g, "").length;
    if (!PHONE_ALLOWED_CHARS.test(phone) || digitCount < 7 || digitCount > 15) {
      errors.phone =
        "Enter 7 to 15 digits (digits, +, spaces, hyphens, or parentheses only), or leave blank.";
    }
  }

  if (!subjectReason || !VALID_REASONS.has(subjectReason)) {
    errors.subjectReason =
      "Please choose the topic that best matches your inquiry.";
  }

  if (message.length < 10) {
    errors.message =
      "Please write at least 10 characters explaining how we can help.";
  } else if (message.length > 2500) {
    errors.message = "Message must be 2,500 characters or fewer.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      fullName,
      email,
      phone,
      subjectReason,
      subjectLabel: getInquiryReasonLabel(subjectReason),
      message,
    },
  };
}

export const LEGAL_REPORT_TYPES: readonly {
  value: LegalReportType;
  label: string;
}[] = [
  { value: "LEGAL_TAKEDOWN", label: "Legal Removal / Takedown Request" },
  { value: "COPYRIGHT", label: "Copyright or Ownership Claim" },
  { value: "CONSENT", label: "Consent or Identity Concern" },
  { value: "PRIVACY", label: "Privacy or Data Deletion Request" },
  { value: "OTHER", label: "Other Compliance Concern" },
] as const;

const VALID_REPORT_TYPES = new Set<string>(
  LEGAL_REPORT_TYPES.map((t) => t.value),
);

export interface LegalReportInputValues {
  reportType: LegalReportType | "";
  targetContentId: string;
  reporterName: string;
  reporterEmail: string;
  details: string;
}

export type LegalReportErrorMap = Partial<
  Record<keyof LegalReportInputValues, string>
>;

export function validateLegalReportForm(values: LegalReportInputValues): {
  valid: boolean;
  errors: LegalReportErrorMap;
  normalized: {
    reportType: LegalReportType;
    targetContentId: string;
    reporterName: string;
    reporterEmail: string;
    details: string;
  };
} {
  const reportType = values.reportType;
  const targetContentId = values.targetContentId.trim() || "UNSPECIFIED";
  const reporterName = values.reporterName.trim();
  const reporterEmail = values.reporterEmail.trim();
  const details = values.details.trim();

  const errors: LegalReportErrorMap = {};

  if (!reportType || !VALID_REPORT_TYPES.has(reportType)) {
    errors.reportType = "Please choose the nature of your legal or removal request.";
  }
  if (targetContentId.length > 80) {
    errors.targetContentId = "Content reference must be 80 characters or fewer.";
  }
  if (reporterName.length < 2 || reporterName.length > 120) {
    errors.reporterName = "Enter a contact name (2 to 120 characters).";
  }
  if (!EMAIL_PATTERN.test(reporterEmail) || reporterEmail.length > 254) {
    errors.reporterEmail = "Enter a valid reply email address.";
  }
  if (details.length < 20 || details.length > 3000) {
    errors.details =
      "Provide clear supporting details (20 to 3,000 characters). Never paste sensitive identity scans here.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      reportType: (VALID_REPORT_TYPES.has(reportType)
        ? reportType
        : "OTHER") as LegalReportType,
      targetContentId,
      reporterName,
      reporterEmail,
      details,
    },
  };
}

const VALID_CATEGORIES = new Set<StoryCategoryId>([
  "romantic-narratives",
  "meaningful-conversations",
  "date-night-experiences",
  "relationship-craft",
]);

export const VALID_RIGHTS_STATUSES = new Set<RightsDocStatus>([
  "NOT_SUBMITTED",
  "PENDING_REVIEW",
  "VERIFIED",
  "EXPIRED",
  "REJECTED",
]);

export const VALID_AGE_STATUSES = new Set<AgeVerificationStatus>([
  "NOT_VERIFIED",
  "PENDING_REVIEW",
  "VERIFIED",
  "FAILED",
]);

export const VALID_CONSENT_STATUSES = new Set<ConsentDocStatus>([
  "NOT_SUBMITTED",
  "PENDING_REVIEW",
  "VERIFIED",
  "REVOKED",
]);

export const VALID_LEGAL_STATUSES = new Set<LegalReviewStatus>([
  "NOT_REVIEWED",
  "IN_REVIEW",
  "CLEARED",
  "FLAGGED",
]);

export const VALID_HOSTING_STATUSES = new Set<HostingApprovalStatus>([
  "NOT_REQUESTED",
  "PENDING",
  "APPROVED",
  "DENIED",
]);

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function validateCreateCataloguePayload(raw: Record<string, unknown>): {
  valid: boolean;
  error?: string;
  data?: {
    internalTitle: string;
    publicTitle: string;
    slug: string;
    description: string;
    categoryId: StoryCategoryId;
    contentSource: string;
    language: string;
    durationLabel: string;
    contentDescriptor: string;
    approvedTerritories: string[];
  };
} {
  const internalTitle = String(raw.internalTitle ?? "").trim();
  const publicTitle = String(raw.publicTitle ?? "").trim() || internalTitle;
  const slug = sanitizeSlug(String(raw.slug ?? publicTitle));
  const description = String(raw.description ?? "").trim();
  const categoryId = String(raw.categoryId ?? "romantic-narratives") as StoryCategoryId;
  const contentSource = String(raw.contentSource ?? "").trim();
  const language = String(raw.language ?? "English").trim() || "English";
  const durationLabel =
    String(raw.durationLabel ?? "Preview placeholder").trim() ||
    "Preview placeholder";
  const contentDescriptor =
    String(raw.contentDescriptor ?? "Non-explicit editorial preview").trim() ||
    "Non-explicit editorial preview";

  if (internalTitle.length < 3 || internalTitle.length > 140) {
    return {
      valid: false,
      error: "Internal title must be between 3 and 140 characters.",
    };
  }
  if (description.length < 15 || description.length > 1500) {
    return {
      valid: false,
      error: "Description must be between 15 and 1,500 characters.",
    };
  }
  if (contentSource.length < 2 || contentSource.length > 160) {
    return {
      valid: false,
      error: "Content source / licensor must be between 2 and 160 characters.",
    };
  }
  if (!VALID_CATEGORIES.has(categoryId)) {
    return { valid: false, error: "Invalid story category." };
  }
  if (!slug) {
    return { valid: false, error: "Could not derive a valid URL slug." };
  }

  const rawTerritories = Array.isArray(raw.approvedTerritories)
    ? raw.approvedTerritories
    : typeof raw.approvedTerritories === "string"
      ? raw.approvedTerritories.split(",")
      : [];

  const approvedTerritories = Array.from(
    new Set(
      rawTerritories
        .map((t) => String(t).trim().toUpperCase())
        .filter((t) => /^[A-Z]{2,6}$/.test(t)),
    ),
  );

  return {
    valid: true,
    data: {
      internalTitle,
      publicTitle,
      slug,
      description,
      categoryId,
      contentSource,
      language,
      durationLabel,
      contentDescriptor,
      approvedTerritories,
    },
  };
}
