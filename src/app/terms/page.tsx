import type { Metadata } from "next";
import { LegalDocumentShell } from "@/components/legal/LegalDocumentShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use (Legal Review Placeholder)",
  description:
    "Pre-approval Terms of Use placeholder outlining non-transactional preview scope and pending legal review.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalDocumentShell
      title="Terms of Use (Placeholder for Legal Review)"
      breadcrumbLabel="Terms of Use (Draft)"
      path="/terms"
      lastUpdatedLabel="2026-12-08"
      summary="Draft Terms placeholder submitted for legal review governing access to this non-transactional platform preview."
      missingOwnerInputs={[
        "[MISSING_OWNER_INPUT: Confirmed operator legal entity name, registration number, and registered address]",
        "[MISSING_OWNER_INPUT: Counsel-reviewed governing law, dispute resolution, and age-assurance clauses]",
        "[MISSING_OWNER_INPUT: Confirmed acceptable-use and territory restriction terms]",
      ]}
      sections={[
        {
          id: "preview-only-status",
          heading: "1. Non-Transactional Preview Scope",
          paragraphs: [
            "This website operates strictly as a non-transactional preview while legal classification, commercial distribution rights, performer consent documentation, and written hosting and payment-provider approvals remain pending.",
            "Nothing on this preview constitutes a binding commercial offer, live subscription, or guarantee of future content availability.",
          ],
        },
        {
          id: "prohibited-conduct",
          heading: "2. Acceptable Use & Content Restrictions",
          paragraphs: [
            "Automated scraping, unauthorized redistribution of editorial text or artwork, and attempts to probe administrative endpoints are strictly prohibited.",
            "Non-consensual, unlawful, or unverified material is strictly barred from the platform catalogue.",
          ],
        },
        {
          id: "future-commercial-terms",
          heading: "3. Future Commercial Access (Disabled)",
          paragraphs: [
            "No checkout, payment gateway, or media delivery is enabled. Commercial terms will only be drafted and published if qualified legal counsel and relevant providers approve operations in writing.",
          ],
        },
      ]}
    />
  );
}
