import type { Metadata } from "next";
import Image from "next/image";
import {
  ArrowDown,
  FileCheck2,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { storyCategories } from "@/data/categories";
import { initialCatalogueRecords } from "@/data/catalogue";
import { helpFaqs } from "@/data/faqs";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Alert } from "@/components/ui/Alert";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CatalogueCard } from "@/components/catalogue/CatalogueCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, buildWebSiteSchema } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `${siteConfig.brandName} — ${siteConfig.tagline}`,
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  const previewHighlights = initialCatalogueRecords.slice(0, 3);
  const previewFaqs = helpFaqs.map((faq) => ({
    id: faq.id,
    question: faq.question,
    answer: faq.answer,
  }));

  const editorialPillars = [
    {
      icon: HeartHandshake,
      title: "Dignified Storytelling",
      detail:
        "Warm, emotionally resonant romance and relationship experiences without cheap visual clichés.",
    },
    {
      icon: FileCheck2,
      title: "Rights & Consent First",
      detail:
        "Commercial distribution remains paused until documented ownership, age, and consent checks are verified.",
    },
    {
      icon: ShieldCheck,
      title: "Legal & Provider Review",
      detail:
        "No live payment processor or media delivery activates without written compliance sign-off.",
    },
    {
      icon: Lock,
      title: "Privacy-Conscious Design",
      detail:
        "Zero third-party ad trackers, no checkout collection, and strictly non-explicit editorial visuals.",
    },
  ] as const;

  return (
    <>
      <JsonLd data={buildWebSiteSchema()} />

      {/* 1. Editorial Hero */}
      <SectionWrapper surface="canvas" spacing="spacious">
        <Container className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <Badge tone="brand" icon={<Sparkles className="h-3.5 w-3.5" />}>
              Non-Transactional Preview • Under Review
            </Badge>

            <h1 className="max-w-[16ch] font-serif text-[length:var(--text-display)] font-semibold leading-[var(--leading-display)] tracking-tight text-[var(--color-ink-primary)]">
              {siteConfig.tagline}
            </h1>

            <p className="max-w-[48ch] text-[length:var(--text-lead)] leading-relaxed text-[var(--color-ink-secondary)]">
              {siteConfig.description}
            </p>

            <Alert
              tone="warning"
              title="Preview Status Disclosure"
              className="max-w-[54ch]"
            >
              This platform preview is currently under legal, licensing,
              payment, and hosting-provider review. No commercial catalogue is
              available for purchase or streaming.
            </Alert>

            <div className="flex flex-wrap gap-3 pt-1">
              <ButtonLink href="#preview-catalogue" size="lg">
                <span>View Editorial Preview</span>
                <ArrowDown aria-hidden="true" className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="#editorial-standards" variant="secondary" size="lg">
                Our Editorial Standards
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] shadow-[var(--shadow-card-hover)]">
              <Image
                src="/images/editorial/hero-crimson-romance.jpg"
                alt="Intimate candlelit dinner table on a quiet terrace with white linen and crimson garden roses"
                width={1200}
                height={900}
                priority
                sizes="(max-width: 1024px) 100vw, 600px"
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 2. Editorial Standards Strip */}
      <SectionWrapper surface="blush" spacing="compact">
        <Container className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {editorialPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title} className="h-full p-5">
                  <div className="flex items-center gap-2.5 text-[var(--color-brand-primary)]">
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                    <h2 className="font-serif text-lg font-semibold text-[var(--color-ink-primary)]">
                      {pillar.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                    {pillar.detail}
                  </p>
                </Card>
              );
            })}
          </div>
        </Container>
      </SectionWrapper>

      {/* 3. Story Categories */}
      <SectionWrapper surface="canvas">
        <Container className="space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary)]">
              Curated Themes
            </p>
            <h2 className="font-serif text-[length:var(--text-h2)] font-semibold leading-[var(--leading-heading)]">
              A thoughtful approach to connection
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {storyCategories.map((category) => (
              <article
                key={category.id}
                className="editorial-card flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-6 shadow-[var(--shadow-card)]"
              >
                <div className="space-y-2.5">
                  <span className="font-mono text-xs font-bold tabular-nums text-[var(--color-brand-primary)]">
                    0{category.order}
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-[var(--color-ink-primary)]">
                    {category.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                    {category.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </SectionWrapper>

      {/* 4. Safe Placeholder Preview */}
      <SectionWrapper id="preview-catalogue" surface="blush">
        <Container className="space-y-8">
          <div className="max-w-[60ch] space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary)]">
              Safe Preview Selection
            </p>
            <h2 className="font-serif text-[length:var(--text-h2)] font-semibold leading-[var(--leading-heading)]">
              Placeholder concepts under review
            </h2>
            <p className="text-base leading-relaxed text-[var(--color-ink-secondary)]">
              All cards below are non-explicit editorial placeholders illustrating
              our tone and aesthetic. No live video links or purchase actions are
              exposed.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {previewHighlights.map((item) => (
              <CatalogueCard key={item.id} item={item} headingLevel="h3" />
            ))}
          </div>
        </Container>
      </SectionWrapper>

      {/* 5. Editorial & Compliance Standards Highlight */}
      <SectionWrapper id="editorial-standards" surface="wine">
        <Container className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-6">
            <Badge tone="brand">Non-Transactional Preview Policy</Badge>
            <h2 className="font-serif text-[length:var(--text-h2)] font-semibold leading-[var(--leading-heading)] text-white">
              Publication and commerce stay locked until every approval is verified
            </h2>
            <p className="text-base leading-relaxed text-[var(--color-ink-inverse-blush)]/90">
              No commercial catalogue is published or sold until documented
              ownership rights, performer age verification, informed consent,
              independent legal classification, territory restrictions, and
              written payment and hosting-provider approvals are formally secured.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[var(--radius-xl)] border border-white/20 bg-[var(--color-brand-primary)] shadow-[var(--shadow-drawer)]">
              <Image
                src="/images/editorial/editorial-connection-hands.jpg"
                alt="Couple's hands resting gently across a white linen cafe table beside coffee cups and stationery tied with a crimson ribbon"
                width={1200}
                height={900}
                sizes="(max-width: 1024px) 100vw, 560px"
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 6. Questions & Transparency */}
      <SectionWrapper id="faq" surface="canvas">
        <Container variant="reading" className="space-y-8">
          <div className="space-y-2 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary)]">
              Platform Transparency
            </p>
            <h2 className="font-serif text-[length:var(--text-h2)] font-semibold leading-[var(--leading-heading)]">
              Common preview &amp; status questions
            </h2>
          </div>

          <Accordion items={previewFaqs} defaultOpenFirst />
        </Container>
      </SectionWrapper>
    </>
  );
}
