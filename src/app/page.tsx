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

  const hinglishVerses = [
    {
      tag: "❤️ Dil Ki Baat",
      line: "“Kuch baatein lafzon mein nahi, sirf aankhon ki khamoshi mein samajh aati hain.”",
      caption: "Moments of unspoken closeness — warm, gentle, and unforgettable.",
    },
    {
      tag: "🕯️ Shaam Ka Sukoon",
      line: "“Tez bhaagti duniya mein, ek aisi shaam jahan sirf tum, sukoon aur pyaar ho.”",
      caption: "Unhurried evenings built around real presence and tenderness.",
    },
    {
      tag: "🌹 Pyaar Aur Saath",
      line: "“Asli mohabbat woh hai jo dil ko sukoon de aur har lamhe ko khaas bana de.”",
      caption: "Graceful romance crafted with warmth, care, and mutual respect.",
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
              Editorial Showcase ❤️✨
            </Badge>

            <h1 className="max-w-[16ch] font-serif text-[length:var(--text-display)] font-semibold leading-[var(--leading-display)] tracking-tight text-[var(--color-ink-primary)]">
              {siteConfig.tagline}
            </h1>

            <p className="max-w-[48ch] text-[length:var(--text-lead)] leading-relaxed text-[var(--color-ink-secondary)]">
              {siteConfig.description}
            </p>

            <p className="max-w-[46ch] border-l-2 border-[var(--color-brand-primary)] pl-4 font-serif text-lg italic leading-relaxed text-[var(--color-brand-primary)]">
              “Dil se dil tak — har shaam ek khoobsurat kahaani, har mulaqat ek
              pyaar bhara ehsaas.” 🌹🕯️
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <ButtonLink href="#preview-catalogue" size="lg">
                <span>View Romantic Gallery ❤️</span>
                <ArrowDown aria-hidden="true" className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="#editorial-standards" variant="secondary" size="lg">
                Romantic Verses &amp; Promise 🌹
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

      {/* 4. Visual Editorial & Hinglish Gallery */}
      <SectionWrapper id="preview-catalogue" surface="blush">
        <Container className="space-y-8">
          <div className="max-w-[64ch] space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary)]">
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

      {/* 5. Romantic Hinglish Lines & Editorial Promise */}
      <SectionWrapper id="editorial-standards" surface="wine">
        <Container className="space-y-10">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-4 lg:col-span-6">
              <Badge tone="brand">Prem, Ehsaas &amp; Editorial Promise 💌</Badge>
              <h2 className="font-serif text-[length:var(--text-h2)] font-semibold leading-[var(--leading-heading)] text-white">
                Pyaar sirf alfaaz nahi, ek sukoon bhari maujoodgi hai ❤️
              </h2>
              <p className="text-base leading-relaxed text-[var(--color-ink-inverse-blush)]/90">
                Crafted in Indian English &amp; Hinglish for moments filled with
                warmth, respect, and quiet romance. Publication and commerce
                stay locked until documented ownership rights, age
                verification, consent, and written provider approvals are secured.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="overflow-hidden rounded-[var(--radius-xl)] border border-white/20 bg-[var(--color-brand-primary)] shadow-[var(--shadow-drawer)]">
                <Image
                  src="/images/editorial/editorial-connection-hands.jpg"
                  alt="Couple's hands resting gently across a white linen cafe table beside coffee cups and stationery tied with a crimson ribbon"
                  width={800}
                  height={600}
                  sizes="(max-width: 640px) 100vw, 280px"
                  className="aspect-[4/3] h-auto w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-[var(--radius-xl)] border border-white/20 bg-[var(--color-brand-primary)] shadow-[var(--shadow-drawer)]">
                <Image
                  src="/images/editorial/editorial-monsoon-chai.svg"
                  alt="Steaming chai cups beside an antique brass lantern and crimson rose petals on a rainy veranda"
                  width={800}
                  height={600}
                  sizes="(max-width: 640px) 100vw, 280px"
                  className="aspect-[4/3] h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {hinglishVerses.map((verse) => (
              <div
                key={verse.tag}
                className="rounded-[var(--radius-xl)] border border-white/15 bg-white/10 p-5 backdrop-blur-sm"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink-rose-light)]">
                  {verse.tag}
                </p>
                <p className="mt-2 font-serif text-lg italic leading-snug text-white">
                  {verse.line}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-inverse-blush)]/85">
                  {verse.caption}
                </p>
              </div>
            ))}
          </div>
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
