import type { Metadata } from "next";
import { LegalDocumentShell } from "@/components/legal/LegalDocumentShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund Policy (Legal Review Placeholder)",
  description:
    "Pre-approval Refund Policy placeholder confirming all commerce is currently disabled pending written legal and payment compliance clearance.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <LegalDocumentShell
      title="Refund & Cancellation Policy (Placeholder for Legal Review)"
      breadcrumbLabel="Refund Policy (Draft)"
      path="/refund-policy"
      lastUpdatedLabel="2026-12-08"
      summary="Placeholder refund policy awaiting legal counsel and payment-processor compliance alignment; no purchases are currently accepted."
      missingOwnerInputs={[
        "[MISSING_OWNER_INPUT: Counsel & payment-provider aligned cancellation/refund window]",
        "[MISSING_OWNER_INPUT: Billing support email and SLA hours]",
      ]}
      sections={[
        {
          id: "no-active-commerce",
          heading: "1. No Active Transactions",
          paragraphs: [
            "All checkout and payment integrations are disabled on this platform preview. No charges, memberships, or digital orders are accepted.",
          ],
        },
        {
          id: "planned-refund-principles",
          heading: "2. Planned Future Principles (Subject to Review)",
          paragraphs: [
            "Should a compliant, cleared catalogue launch in the future after written payment-provider approval, clear pre-checkout pricing, access durations, and duplicate-charge or defective-access remedies will be published here prior to checkout activation.",
          ],
        },
      ]}
    />
  );
}
