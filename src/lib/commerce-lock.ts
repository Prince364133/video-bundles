import "server-only";

/**
 * Hard fail-closed lock for all commerce, payment processor, and explicit
 * media delivery integrations until written compliance, legal, payment, and
 * hosting-provider approvals are formally documented.
 */
export interface DisabledIntegrationBoundary {
  id: string;
  name: string;
  status: "DISABLED_AWAITING_WRITTEN_APPROVAL";
  summary: string;
  prerequisites: readonly string[];
}

export const COMMERCE_DISABLED_MESSAGE =
  "Commerce and checkout are disabled. No payment processor may be activated until its compliance team reviews the exact business model and issues written approval.";

export const MEDIA_DELIVERY_DISABLED_MESSAGE =
  "Media playback and delivery are disabled. Google Drive and public media links are prohibited, and no explicit content is hosted or served.";

export const INTEGRATION_PLACEHOLDERS: readonly DisabledIntegrationBoundary[] = [
  {
    id: "payment-processor",
    name: "Payment Processor Integration (Placeholder)",
    status: "DISABLED_AWAITING_WRITTEN_APPROVAL",
    summary:
      "Live checkout is permanently locked. Written acceptance from the payment provider's compliance desk for the finalized lawful catalogue is required before selecting or enabling a gateway.",
    prerequisites: [
      "Written legal opinion confirming content legality per target territory",
      "Full business-model disclosure and written gateway compliance approval",
      "Verified refund, chargeback, and complaint SLA alignment",
    ],
  },
  {
    id: "media-hosting",
    name: "Media Storage & Signed Playback Provider (Placeholder)",
    status: "DISABLED_AWAITING_WRITTEN_APPROVAL",
    summary:
      "No video files or public delivery links exist. Google Drive is expressly prohibited for explicit media delivery; future compliant streaming requires written provider acceptable-use confirmation and short-lived server-signed URLs.",
    prerequisites: [
      "Written hosting-provider acceptance for exact content category",
      "Title-by-title rights, age, consent, and legal clearance (APPROVED state)",
      "Authenticated entitlement checks and short-lived signed playback tokens",
    ],
  },
] as const;

export function getDisabledCommerceResponsePayload() {
  return {
    ok: false,
    disabled: true,
    error: COMMERCE_DISABLED_MESSAGE,
  } as const;
}

export function getDisabledDeliveryResponsePayload() {
  return {
    verified: false,
    disabled: true,
    error: MEDIA_DELIVERY_DISABLED_MESSAGE,
  } as const;
}
