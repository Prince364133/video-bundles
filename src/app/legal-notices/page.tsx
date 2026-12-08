import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { LegalReportForm } from "@/components/forms/LegalReportForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Legal Reporting & Removal Requests",
  description:
    "Submit copyright, consent, privacy, or legal content-removal requests with auditable intake tracking.",
  path: "/legal-notices",
});

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Legal Notices & Removal Requests" },
] as const;

export default async function LegalNoticesPage({
  searchParams,
}: {
  searchParams: Promise<{ content?: string }>;
}) {
  const params = await searchParams;
  const defaultContentId = (params.content ?? "").trim().slice(0, 80);

  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />

      <Container className="space-y-8">
        <Breadcrumbs items={breadcrumbItems} />

        <header className="max-w-[66ch] space-y-4 border-b border-[var(--color-border-subtle)] pb-6">
          <Badge tone="brand">Compliance &amp; Takedown Channel</Badge>
          <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
            Legal Reporting &amp; Removal Requests
          </h1>
          <p className="text-[length:var(--text-lead)] leading-relaxed text-[var(--color-ink-secondary)]">
            Use this form to submit copyright claims, consent or privacy
            concerns, or formal takedown notices. Every request creates an
            auditable compliance intake reference.
          </p>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Alert tone="info" title="Immediate Precautionary Hold">
              In our administrative governance workflow, any item facing a
              credible rights, consent, or legal dispute can be immediately
              transitioned to <code>SUSPENDED</code> or <code>REMOVED</code>{" "}
              with mandatory reason logging.
            </Alert>

            <div className="space-y-3 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-6 text-sm text-[var(--color-ink-secondary)]">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-ink-primary)]">
                Designated Contact Placeholders
              </h2>
              <p>
                <strong>Grievance / Legal Officer:</strong>{" "}
                [MISSING_OWNER_INPUT: Designated officer name]
              </p>
              <p>
                <strong>Notice Email:</strong>{" "}
                [MISSING_OWNER_INPUT: Monitored legal/DMCA email]
              </p>
              <p>
                <strong>Postal Service Address:</strong>{" "}
                [MISSING_OWNER_INPUT: Registered correspondence address]
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6 text-sm text-[var(--color-ink-secondary)]">
                  Loading removal request form…
                </div>
              }
            >
              <LegalReportForm defaultContentId={defaultContentId} />
            </Suspense>
          </div>
        </div>
      </Container>
    </SectionWrapper>
  );
}
