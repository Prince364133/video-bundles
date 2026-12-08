import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert, ShieldCheck } from "lucide-react";
import { getCurrentAdminSession } from "@/lib/auth";
import {
  COMMERCE_DISABLED_MESSAGE,
  INTEGRATION_PLACEHOLDERS,
  MEDIA_DELIVERY_DISABLED_MESSAGE,
} from "@/lib/commerce-lock";
import { buildPageMetadata } from "@/lib/seo";
import { IntegrationReadinessMatrix } from "@/components/admin/IntegrationReadinessMatrix";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Integration Readiness Matrix",
  description:
    "Restricted read-only compliance status for payment processing, media hosting, and legal sign-off.",
  path: "/admin/integrations",
  noIndex: true,
});

export default async function AdminIntegrationsPage() {
  const session = await getCurrentAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/integrations");
  }

  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                Role: {session.role}
              </Badge>
              <Badge tone="warning" icon={<ShieldAlert className="h-3.5 w-3.5" />}>
                DISABLED / NOT APPROVED
              </Badge>
            </div>
            <h1 className="font-serif text-2xl font-semibold text-[var(--color-ink-primary)] sm:text-3xl">
              Integration Readiness Matrix
            </h1>
            <p className="max-w-3xl text-sm text-[var(--color-ink-secondary)]">
              Read-only compliance hold overview. Payment processing, video
              hosting, and public catalogue distribution cannot be enabled until
              written approvals exist for every gate below.
            </p>
          </div>

          <ButtonLink href="/admin" variant="secondary" size="sm">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Back to Governance Console</span>
          </ButtonLink>
        </div>

        <Alert tone="warning" title="Hard Compliance Lock Active">
          <p>{COMMERCE_DISABLED_MESSAGE}</p>
          <p className="mt-1">{MEDIA_DELIVERY_DISABLED_MESSAGE}</p>
        </Alert>

        <IntegrationReadinessMatrix items={INTEGRATION_PLACEHOLDERS} />
      </Container>
    </SectionWrapper>
  );
}
