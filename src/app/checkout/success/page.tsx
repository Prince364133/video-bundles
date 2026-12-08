import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Commerce & Media Delivery Disabled",
  description:
    "Checkout and digital delivery remain disabled pending written legal, licensing, payment, and hosting approvals.",
  path: "/checkout/success",
  noIndex: true,
});

export default function CheckoutSuccessPage() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container variant="reading" className="space-y-6">
        <Badge tone="warning" icon={<Lock className="h-3.5 w-3.5" />}>
          Commerce &amp; Delivery Disabled
        </Badge>
        <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
          Checkout and media fulfillment are disabled
        </h1>
        <Alert tone="warning" title="Non-Transactional Preview Notice">
          No payments are processed and no media delivery links (including
          Google Drive) are active on this preview platform. Commerce stays
          disabled until written legal, rights, payment, and hosting approvals
          are documented.
        </Alert>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/">Return Home</ButtonLink>
          <ButtonLink href="/catalogue" variant="secondary">
            Browse Preview Catalogue
          </ButtonLink>
        </div>
      </Container>
    </SectionWrapper>
  );
}
