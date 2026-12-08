/**
 * Centralized brand and compliance boundary configuration
 * for the Crimson Romance homepage-only non-transactional preview.
 */

function cleanEnv(value: string | undefined): string {
  return (value ?? "").replace(/^\uFEFF/, "").trim();
}

const rawSiteUrl = cleanEnv(process.env.NEXT_PUBLIC_SITE_URL) || "http://localhost:3000";

export const siteConfig = {
  brandName: "Crimson Romance",
  brandNotice: "Proposed working brand identity (not a cleared trademark)",
  shortBrandName: "Crimson Romance",
  tagline: "Stories that bring people closer.",
  description:
    "A thoughtfully curated destination for romance, connection and meaningful experiences.",
  previewStatusLabel: "Platform Preview — Under Legal, Rights & Provider Review",
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  locale: "en_IN",
  language: "en-IN",
  operatorLocation: "India",

  /**
   * Unconfirmed owner legal identity fields requiring formal confirmation before launch.
   */
  supportEmail: null as string | null,
  isSupportEmailConfigured: false as const,
  legalEntityName: null as string | null,
  businessAddress: null as string | null,
  grievanceOfficerName: null as string | null,
  domainConfirmed: false,

  /**
   * Commerce, payment processing, and explicit-video publishing remain strictly disabled
   * pending written legal counsel, distribution-rights, and provider approvals.
   */
  commerceEnabled: false as const,
  explicitPublishingEnabled: false as const,
} as const;
