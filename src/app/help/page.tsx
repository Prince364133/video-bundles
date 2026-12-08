import type { Metadata } from "next";
import Image from "next/image";
import { helpFaqs } from "@/data/faqs";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Help Centre",
  description:
    "Answers about the Crimson Romance non-transactional preview, editorial standards, privacy practices, and legal reporting procedures.",
  path: "/help",
});

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Help Centre" },
] as const;

export default function HelpPage() {
  const accordionItems = helpFaqs.map((entry) => ({
    id: entry.id,
    question: entry.question,
    answer: entry.answer,
    meta: `Topic: ${entry.category}`,
  }));

  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />

      <Container className="space-y-8">
        <Breadcrumbs items={breadcrumbItems} />

        <header className="max-w-[66ch] space-y-4 border-b border-[var(--color-border-subtle)] pb-6">
          <Badge tone="brand">Help Centre</Badge>
          <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
            Help Centre &amp; Platform Transparency
          </h1>
          <p className="text-[length:var(--text-lead)] leading-relaxed text-[var(--color-ink-secondary)]">
            Clear answers covering our under-review platform preview, disabled
            commerce and streaming boundaries, editorial standards, and legal
            notices.
          </p>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-6 lg:col-span-8">
            <Accordion items={accordionItems} defaultOpenFirst />

            <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-6">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-ink-primary)]">
                Need direct support or want to report a concern?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                Reach our team via the Contact page for general or licensing
                enquiries, or use Legal Notices to submit a formal removal
                request.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <ButtonLink href="/contact">Contact Support</ButtonLink>
                <ButtonLink href="/legal-notices" variant="secondary">
                  Legal &amp; Removal Notices
                </ButtonLink>
              </div>
            </div>
          </div>

          <aside className="w-full space-y-4 lg:sticky lg:top-28 lg:col-span-4">
            <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] shadow-[var(--shadow-card)]">
              <Image
                src="/images/editorial/editorial-connection-hands.jpg"
                alt="Couple's hands resting across white linen beside coffee cups and crimson-tied stationery"
                width={800}
                height={600}
                sizes="(max-width: 1024px) 100vw, 360px"
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </div>
          </aside>
        </div>
      </Container>
    </SectionWrapper>
  );
}
