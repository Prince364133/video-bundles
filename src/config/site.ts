/**
 * Centralized brand, navigation, contact, and compliance boundary configuration
 * for the Crimson Romance non-transactional platform preview.
 */

export interface NavItem {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: readonly NavItem[];
}

function cleanEnv(value: string | undefined): string {
  return (value ?? "").replace(/^\uFEFF/, "").trim();
}

const rawSupportEmail = cleanEnv(process.env.NEXT_PUBLIC_SUPPORT_EMAIL);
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
   * Owner input guard: never fabricate or guess a support email address.
   */
  supportEmail: rawSupportEmail.length > 0 ? rawSupportEmail : null,
  isSupportEmailConfigured: rawSupportEmail.length > 0,

  /**
   * Unconfirmed owner legal identity fields requiring formal confirmation before launch.
   */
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
  leadCaptureProviderName: "180 Traffic Director",

  primaryNav: [
    { label: "Home", href: "/" },
    { label: "Catalogue", href: "/catalogue" },
    { label: "About", href: "/about" },
    { label: "Help Centre", href: "/help" },
    { label: "Contact", href: "/contact" },
    { label: "Legal Notices", href: "/legal-notices" },
  ] satisfies readonly NavItem[],

  adminNavEntry: {
    label: "Admin Review",
    href: "/admin",
  } satisfies NavItem,

  footerColumns: [
    {
      heading: "Platform Preview",
      links: [
        { label: "Home", href: "/" },
        { label: "Catalogue Shell", href: "/catalogue" },
        { label: "About & Standards", href: "/about" },
        { label: "Catalogue Governance", href: "/admin" },
      ],
    },
    {
      heading: "Support & Reporting",
      links: [
        { label: "Help Centre", href: "/help" },
        { label: "Contact & Enquiries", href: "/contact" },
        { label: "Legal & Removal Requests", href: "/legal-notices" },
      ],
    },
    {
      heading: "Policies (Legal Review)",
      links: [
        { label: "Privacy Policy (Draft)", href: "/privacy" },
        { label: "Terms of Use (Draft)", href: "/terms" },
        { label: "Refund Policy (Draft)", href: "/refund-policy" },
      ],
    },
  ] satisfies readonly FooterColumn[],
} as const;
