import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ContactFormFromParams } from "@/components/forms/ContactFormFromParams";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Enquiries",
  description:
    "Contact Crimson Romance for preview enquiries, creator rights licensing questions, or privacy requests via Gmail Compose and fallback options.",
  path: "/contact",
});

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Contact" },
] as const;

export default function ContactPage() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />

      <Container className="space-y-8">
        <Breadcrumbs items={breadcrumbItems} />

        <header className="max-w-[66ch] space-y-4">
          <Badge tone="brand">Support &amp; Compliance Desk</Badge>
          <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
            Contact &amp; Platform Enquiries
          </h1>
          <p className="text-[length:var(--text-lead)] leading-relaxed text-[var(--color-ink-secondary)]">
            Reach out about editorial partnerships, rights licensing questions,
            privacy requests, or preview accessibility. For formal takedown
            requests, visit Legal Notices.
          </p>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] shadow-[var(--shadow-card)]">
              <Image
                src="/images/editorial/editorial-letters-journal.svg"
                alt="Editorial linen journal, wax-sealed stationery, and single crimson rose"
                width={800}
                height={600}
                sizes="(max-width: 1024px) 100vw, 480px"
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </div>

            <Card>
              <CardHeader>
                <Badge tone="romance">How Enquiries Work</Badge>
                <h2 className="pt-2 font-serif text-xl font-semibold">
                  Transparent, data-minimised intake
                </h2>
              </CardHeader>
              <CardBody>
                <ul className="list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  <li>
                    <strong className="text-[var(--color-ink-primary)]">
                      Prefilled Gmail Compose:
                    </strong>{" "}
                    When configured, valid submissions prepare an editable Gmail
                    draft so you review everything before sending.
                  </li>
                  <li>
                    <strong className="text-[var(--color-ink-primary)]">
                      Reliable Fallbacks:
                    </strong>{" "}
                    One-click email client links (<code>mailto:</code>) and clipboard copy
                    remain available immediately.
                  </li>
                  <li>
                    <strong className="text-[var(--color-ink-primary)]">
                      Never Share Sensitive Documents Here:
                    </strong>{" "}
                    Do not submit identity scans, bank details, or private
                    credentials over standard contact forms.
                  </li>
                </ul>

                <div className="border-t border-[var(--color-border-subtle)] pt-4 text-xs text-[var(--color-ink-secondary)]">
                  <p>
                    <strong>Support Recipient:</strong>{" "}
                    {siteConfig.supportEmail ??
                      "Pending confirmation (NEXT_PUBLIC_SUPPORT_EMAIL)"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <ButtonLink href="/catalogue" variant="secondary" size="sm">
                    Catalogue Shell
                  </ButtonLink>
                  <ButtonLink href="/legal-notices" variant="ghost" size="sm">
                    Removal Requests
                  </ButtonLink>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <Suspense
              fallback={
                <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6 text-sm text-[var(--color-ink-secondary)]">
                  Loading contact form…
                </div>
              }
            >
              <ContactFormFromParams />
            </Suspense>
          </div>
        </div>
      </Container>
    </SectionWrapper>
  );
}
