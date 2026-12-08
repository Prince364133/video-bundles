import type { Metadata } from "next";
import { LegalDocumentShell } from "@/components/legal/LegalDocumentShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy (Legal Review Placeholder)",
  description:
    "Pre-approval Privacy Policy placeholder detailing data minimisation, session security, and pending legal counsel review.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalDocumentShell
      title="Privacy Policy (Placeholder for Legal Review)"
      breadcrumbLabel="Privacy Policy (Draft)"
      path="/privacy"
      lastUpdatedLabel="2026-12-08"
      summary="Placeholder notice prepared for legal review outlining minimal data collection during the non-transactional preview."
      missingOwnerInputs={[
        "[MISSING_OWNER_INPUT: Confirmed Data Protection / Grievance Officer name & monitored contact email]",
        "[MISSING_OWNER_INPUT: Counsel-approved retention schedule for inquiry & legal notice logs]",
        "[MISSING_OWNER_INPUT: Confirmed data residency & third-party processor disclosures]",
      ]}
      sections={[
        {
          id: "data-minimisation",
          heading: "1. Data Minimisation in Preview Mode",
          paragraphs: [
            "Browsing public preview pages requires no user registration and loads zero third-party advertising pixels or behavioral trackers.",
            "When you submit an inquiry (/contact) or legal removal request (/legal-notices), only the contact fields and explanation you provide are processed.",
          ],
        },
        {
          id: "identity-protection",
          heading: "2. Restricted Compliance Records",
          paragraphs: [
            "Sensitive identity or performer verification documents are never stored in public web folders and must not be submitted through public contact forms.",
            "Administrative audit logs record governance actions while stripping passwords, session tokens, and confidential secrets.",
          ],
        },
        {
          id: "cookies-and-rights",
          heading: "3. Session Cookies & Deletion Requests",
          paragraphs: [
            "Strictly necessary HttpOnly session cookies are used solely for authenticated administrative governance routes (/admin). Public visitors receive no tracking cookies.",
            "Correction or deletion inquiries may be submitted via /contact or /legal-notices pending final published grievance contact details.",
          ],
        },
      ]}
    />
  );
}
