import type { Metadata } from "next";
import {
  FileCheck2,
  HeartHandshake,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { storyCategories } from "@/data/categories";
import { initialCatalogueRecords } from "@/data/catalogue";
import { helpFaqs } from "@/data/faqs";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { HeroLiveStage } from "@/components/hero/HeroLiveStage";
import { LiveVerseShowcase } from "@/components/sections/LiveVerseShowcase";
import { Accordion } from "@/components/ui/Accordion";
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
  const previewHighlights = initialCatalogueRecords;
  const previewFaqs = helpFaqs.map((faq) => ({
    id: faq.id,
    question: faq.question,
    answer: faq.answer,
  }));

  const editorialPillars = [
    {
      icon: HeartHandshake,
      title: "Dil Se Storytelling ❤️",
      detail:
        "Warm Indian-English & Hinglish romance with emotional depth and zero cheap adult-site noise.",
    },
    {
      icon: FileCheck2,
      title: "Rights & Consent First 💌",
      detail:
        "Commercial distribution remains paused until documented ownership, age, and consent checks are verified.",
    },
    {
      icon: ShieldCheck,
      title: "Standards & Trust 🕯️",
      detail:
        "No live payment processor or media delivery activates without written compliance sign-off.",
    },
    {
      icon: Lock,
      title: "Peaceful & Private ✨",
      detail:
        "Zero third-party ad trackers, no checkout collection, and strictly restrained editorial visuals.",
    },
  ] as const;

  return (
    <>
      <JsonLd data={buildWebSiteSchema()} />

      {/* 1. Vibrant Velvet-Crimson Animated Hero */}
      <HeroLiveStage />

      {/* 2. Crimson Editorial Values Band */}
      <SectionWrapper surface="crimson" spacing="compact">
        <Container className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {editorialPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card
                  key={pillar.title}
                  className="editorial-card-live h-full border-[#f8cdd5] bg-white p-5"
                >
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
            <p className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-surface-brand-tint)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary)]">
              Curated Themes • Dil Ki Duniya 🌙
            </p>
            <h2 className="font-serif text-[length:var(--text-h2)] font-semibold leading-[var(--leading-heading)]">
              A thoughtful approach to connection ❤️
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {storyCategories.map((category) => (
              <article
                key={category.id}
                className="editorial-card editorial-card-live flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] border-t-4 border-t-[var(--color-brand-primary)] bg-[var(--color-bg-blush)] p-6 shadow-[var(--shadow-card)]"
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

      {/* 4. Visual Editorial & Hinglish Gallery */}
      <SectionWrapper id="preview-catalogue" surface="blush">
        <Container className="space-y-8">
          <div className="max-w-[64ch] space-y-2">
            <p className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-surface-brand-tint)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary)]">
              Visual Editorial Gallery &amp; Hinglish Moods 🌹✨
            </p>
            <h2 className="font-serif text-[length:var(--text-h2)] font-semibold leading-[var(--leading-heading)]">
              Warm evenings, quiet love notes &amp; safe preview concepts
            </h2>
            <p className="text-base leading-relaxed text-[var(--color-ink-secondary)]">
              Pyaar bhare lamhe aur Indian evening aesthetics — all six cards
              use curated, non-explicit local artwork. No live video links or
              purchase actions are exposed.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {previewHighlights.map((item) => (
              <CatalogueCard key={item.id} item={item} headingLevel="h3" />
            ))}
          </div>
        </Container>
      </SectionWrapper>

      {/* 5. Interactive Live Hinglish Romance Explorer & Standards */}
      <SectionWrapper id="editorial-standards" surface="wine">
        <Container>
          <LiveVerseShowcase />
        </Container>
      </SectionWrapper>

      {/* 6. Questions & Transparency */}
      <SectionWrapper id="faq" surface="canvas">
        <Container variant="reading" className="space-y-8">
          <div className="space-y-2 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary)]">
              Platform Transparency 🕯️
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
