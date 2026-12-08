"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowDown, Pause, Play, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import { prefersReducedMotion } from "@/lib/motion";
import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";

interface HeroScene {
  id: string;
  tag: string;
  title: string;
  hinglishLine: string;
  imageSrc: string;
  imageAlt: string;
  badgeText: string;
}

const HERO_SCENES: readonly HeroScene[] = [
  {
    id: "scene-terrace",
    tag: "🌹 Chaandni Terrace",
    title: "Candlelit Evenings & Gulab",
    hinglishLine:
      "“Shaam ki halki roshni, laal gulab aur sirf tumhara saath.” ✨",
    imageSrc: "/images/editorial/hero-crimson-romance.jpg",
    imageAlt:
      "Intimate candlelit dinner table on a quiet terrace with white linen and crimson garden roses",
    badgeText: "❤️ 6 Curated Moods • Hinglish & Indian English",
  },
  {
    id: "scene-chai",
    tag: "☕ Barish & Chai",
    title: "Barish, Chai & Unkahe Alfaaz",
    hinglishLine:
      "“Baarish ki boondein aur do cup garam chai — dil ki har baat bina kahe.” ❤️",
    imageSrc: "/images/editorial/editorial-monsoon-chai.svg",
    imageAlt:
      "Steaming chai cups beside an antique brass lantern and crimson rose petals on a rainy veranda",
    badgeText: "🕯️ Monsoon Veranda Edition • Safe Preview",
  },
  {
    id: "scene-hands",
    tag: "💌 Morning Letters",
    title: "Sunday Morning & Dil Ki Baat",
    hinglishLine:
      "“Bina jaldi ke, ek cup coffee aur pyaar bhara khat.” 💌",
    imageSrc: "/images/editorial/editorial-connection-hands.jpg",
    imageAlt:
      "Hands resting beside coffee cups and a ribbon-tied handwritten note on crisp white linen",
    badgeText: "✨ Editorial Connection Series • Non-Explicit",
  },
  {
    id: "scene-diyas",
    tag: "🕯️ Courtyard Diyas",
    title: "Shaam Ke Diyon Ki Roshni",
    hinglishLine:
      "“Har diya ek nayi dua, har gulab ek pyaar bhara ehsaas.” 🌹",
    imageSrc: "/images/editorial/editorial-courtyard-diyas.svg",
    imageAlt:
      "Heritage courtyard at dusk with floating crimson rose blooms and warm glowing diyas",
    badgeText: "🌙 Heritage Dusk Edition • Preview Only",
  },
] as const;

/**
 * Interactive, vibrant velvet-crimson animated Hero showcase inspired by active
 * red gradient framing with continuous floating lighting, Ken Burns imagery,
 * rotating Hinglish romantic moods, and WCAG-compliant Play/Pause motion control.
 */
export function HeroLiveStage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion()) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeScene = HERO_SCENES[activeIndex];
  const pausedFlag = isPlaying ? "false" : "true";

  return (
    <section
      aria-labelledby="hero-heading"
      className="crimson-surface-scope relative overflow-hidden bg-[#5e091a] bg-gradient-to-br from-[#350511] via-[#680b21] to-[#a30f2d] py-10 text-white sm:py-14 lg:py-18"
    >
      {/* Ambient glowing crimson backdrop orbs & drifting ember highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          data-paused={pausedFlag}
          className="animate-aurora-slow absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#d92745]/35 blur-3xl"
        />
        <div
          data-paused={pausedFlag}
          className="animate-aurora-slow absolute -bottom-24 -right-16 h-96 w-96 rounded-full bg-[#ff4d6d]/25 blur-3xl"
        />
        <span
          data-paused={pausedFlag}
          className="animate-float-gentle absolute right-6 top-4 select-none text-base text-[#ffd1da]/45"
        >
          ✨
        </span>
        <span
          data-paused={pausedFlag}
          className="animate-float-gentle absolute bottom-4 left-5 hidden select-none text-lg text-[#ffd1da]/40 sm:inline"
        >
          ❤️
        </span>
        <span
          data-paused={pausedFlag}
          className="animate-float-gentle absolute bottom-5 right-6 hidden select-none text-lg text-[#ffd1da]/40 lg:inline"
        >
          🌹
        </span>
      </div>

      <Container className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 space-y-6 lg:col-span-6">
          {/* Animated pulsing red status pill */}
          <div className="inline-flex items-center gap-2.5 rounded-[var(--radius-pill)] border border-white/25 bg-[#4a0716] px-4 py-2 text-xs font-semibold tracking-wide text-[#ffe4e8] shadow-[0_6px_20px_rgb(10_0_4_/_0.35)]">
            <span className="crimson-pulse-beacon h-2.5 w-2.5 rounded-full bg-[#d92745]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff758f]" />
            </span>
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-[#ffd1da]" />
            <span>Editorial Showcase • Live Hinglish Moods ❤️✨</span>
          </div>

          <h1
            id="hero-heading"
            className="max-w-[16ch] font-serif text-[length:var(--text-display)] font-semibold leading-[var(--leading-display)] tracking-tight text-white"
          >
            Stories that{" "}
            <span className="text-[#ffd1da] drop-shadow-[0_2px_18px_rgb(217_39_69_/_0.55)]">
              bring people
            </span>{" "}
            closer.
          </h1>

          <p className="max-w-[48ch] text-[length:var(--text-lead)] leading-relaxed text-[#ffe4e8]">
            {siteConfig.description}
          </p>

          <p className="max-w-[46ch] rounded-r-[var(--radius-md)] border-l-4 border-[#d92745] bg-[#4a0716] px-4 py-3 font-serif text-base italic leading-relaxed text-[#ffd1da] sm:text-lg">
            “Dil se dil tak — har shaam ek khoobsurat kahaani, har mulaqat ek
            pyaar bhara ehsaas.” 🌹🕯️
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <ButtonLink
              href="#preview-catalogue"
              size="lg"
              variant="romance"
              className="crimson-shimmer border border-white/20 shadow-[0_12px_30px_rgb(217_39_69_/_0.45)]"
            >
              <span>View Romantic Gallery ❤️</span>
              <ArrowDown aria-hidden="true" className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink
              href="#editorial-standards"
              variant="inverse"
              size="lg"
              className="font-semibold"
            >
              Live Verses &amp; Promise 🌹
            </ButtonLink>
          </div>
        </div>

        {/* Framed Animated Showcase Stage matching the reference hero focal card */}
        <div className="min-w-0 lg:col-span-6">
          <div className="rounded-[var(--radius-xl)] border border-[#ff8ea1]/35 bg-[#2a050e] p-3 shadow-[0_24px_60px_rgb(10_0_4_/_0.55)] sm:p-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] border border-white/15 bg-[#3f0512]">
              <Image
                key={activeScene.id}
                src={activeScene.imageSrc}
                alt={activeScene.imageAlt}
                width={1200}
                height={900}
                priority
                sizes="(max-width: 1024px) 100vw, 600px"
                data-paused={pausedFlag}
                className="animate-ken-burns h-full w-full object-cover transition-opacity duration-500"
              />

              {/* Top solid contrast scene tag */}
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[#2a050e] px-3 py-1 text-xs font-semibold text-[#ffe4e8] shadow-[var(--shadow-card)]">
                {activeScene.tag}
              </span>

              {/* Bottom crisp white pill echoing the reference focal pill */}
              <div className="absolute inset-x-3 bottom-3 flex justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-white px-4 py-1.5 text-xs font-semibold text-[#251d20] shadow-[0_8px_24px_rgb(0_0_0_/_0.3)] sm:text-sm">
                  {activeScene.badgeText}
                </span>
              </div>
            </div>

            {/* Live animated quote & switcher bar */}
            <div
              key={activeScene.id}
              className="animate-fade-slide mt-3.5 space-y-3 rounded-[var(--radius-lg)] border border-white/15 bg-[#3d0614] p-3.5 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base font-semibold text-white sm:text-lg">
                  {activeScene.title}
                </p>

                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  aria-label={
                    isPlaying
                      ? "Pause live showcase rotation"
                      : "Resume live showcase rotation"
                  }
                  className="inline-flex min-h-[36px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-pill)] border border-white/30 bg-[#5e091a] px-3 py-1 text-xs font-semibold text-[#ffe4e8] transition-colors hover:bg-[#a30f2d]"
                >
                  {isPlaying ? (
                    <>
                      <Pause aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Resume</span>
                    </>
                  )}
                </button>
              </div>

              <p className="font-serif text-sm italic leading-relaxed text-[#ffd1da] sm:text-base">
                {activeScene.hinglishLine}
              </p>

              <div
                role="group"
                aria-label="Hero showcase moods"
                className="flex flex-wrap gap-2 pt-1"
              >
                {HERO_SCENES.map((scene, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveIndex(idx)}
                      className={
                        selected
                          ? "min-h-[36px] cursor-pointer rounded-[var(--radius-pill)] border border-[#ffd1da] bg-[#d92745] px-3 py-1 text-xs font-semibold text-white shadow-[0_4px_12px_rgb(217_39_69_/_0.4)]"
                          : "min-h-[36px] cursor-pointer rounded-[var(--radius-pill)] border border-white/25 bg-[#2a050e] px-3 py-1 text-xs font-medium text-[#ffe4e8] hover:border-[#ffd1da] hover:bg-[#5e091a]"
                      }
                    >
                      {scene.tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
