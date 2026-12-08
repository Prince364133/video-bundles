import type { Metadata } from "next";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About & Editorial Standards",
  description:
    "Learn about Crimson Romance, our restrained red-and-white editorial approach, and our mandatory legal, rights, and provider review gates.",
  path: "/about",
});

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "About" },
] as const;

export default function AboutPage() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />

      <Container variant="reading" className="space-y-8">
        <Breadcrumbs items={breadcrumbItems} />

        <header className="space-y-4 border-b border-[var(--color-border-subtle)] pb-6">
          <Badge tone="brand">Editorial Approach • Preview</Badge>
          <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
            Stories that bring people closer, built with restraint and care
          </h1>
          <p className="text-[length:var(--text-lead)] leading-relaxed text-[var(--color-ink-secondary)]">
            {siteConfig.description}
          </p>
        </header>

        <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] shadow-[var(--shadow-card)]">
          <Image
            src="/images/editorial/editorial-evening-lanterns.svg"
            alt="Architectural stone courtyard illuminated by warm lanterns and crimson garden blooms"
            width={800}
            height={600}
            priority
            sizes="(max-width: 768px) 100vw, 720px"
            className="aspect-[4/3] h-auto w-full object-cover"
          />
        </div>

        <Alert tone="warning" title="Non-Transactional Preview Notice">
          <strong>{siteConfig.brandName}</strong> is a working preview name and
          has not yet obtained confirmed legal clearance, distribution rights,
          payment-processor acceptance, or hosting-provider approval for a live
          commercial catalogue. No explicit media or checkout is active.
        </Alert>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[var(--color-ink-primary)]">
            Five Mandatory Pre-Launch Approval Gates
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Before any future content could ever move beyond preview status,
            five independent areas must be verified and documented:
          </p>
          <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            <li>
              <strong>Content Legality:</strong> Written assessment from
              qualified legal counsel covering each target jurisdiction.
            </li>
            <li>
              <strong>Commercial Distribution Rights:</strong> Proven ownership
              or signed licensing terms covering territory, duration, and media.
            </li>
            <li>
              <strong>Performer Verification &amp; Consent:</strong> Verified
              adulthood and documented informed consent held securely outside
              public folders.
            </li>
            <li>
              <strong>Payment Provider Approval:</strong> Written compliance
              acceptance after full disclosure of the exact business model.
            </li>
            <li>
              <strong>Hosting Provider Approval:</strong> Written confirmation
              that the storage and delivery provider permits the category.
            </li>
          </ul>
        </section>

        <section className="space-y-3 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-6">
          <h2 className="font-serif text-xl font-semibold text-[var(--color-ink-primary)]">
            Operator &amp; Legal Disclosure Status
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            <strong>Legal Entity:</strong>{" "}
            {siteConfig.legalEntityName ??
              "[MISSING_OWNER_INPUT: Confirmed business entity details]"}
          </p>
          <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            <strong>Support Inbox:</strong>{" "}
            {siteConfig.supportEmail ??
              "[MISSING_OWNER_INPUT: Confirmed support email address]"}
          </p>
        </section>

        <div className="flex flex-wrap gap-3 pt-2">
          <ButtonLink href="/catalogue">Inspect Catalogue Shell</ButtonLink>
          <ButtonLink href="/legal-notices" variant="secondary">
            Legal &amp; Removal Notices
          </ButtonLink>
        </div>
      </Container>
    </SectionWrapper>
  );
}
