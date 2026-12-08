import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "./Container";
import { BrandLogo } from "./BrandLogo";

const marqueeItems = [
  "❤️ Dil Se Dil Tak",
  "🌹 Stories That Bring People Closer",
  "🕯️ Shaam Ki Roshni Aur Sukoon",
  "💌 Prem, Trust & Togetherness",
  "✨ Curated Hinglish & Indian-English Moods",
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-[var(--z-header)] overflow-x-clip border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/95 backdrop-blur-sm">
      {/* Live scrolling crimson mood ribbon matching the vibrant red header aesthetic */}
      <div className="marquee-wrapper overflow-hidden border-b border-[#5e091a] bg-[#7a0b22] bg-gradient-to-r from-[#5e091a] via-[#a30f2d] to-[#7a0b22] py-1.5 text-xs font-medium text-white">
        <p className="sr-only">
          Dil Se Dil Tak — Stories That Bring People Closer — Curated Hinglish
          &amp; Indian-English Moods
        </p>
        <div
          aria-hidden="true"
          className="animate-marquee-track items-center gap-8 whitespace-nowrap"
        >
          {[0, 1].map((loopIndex) => (
            <div key={loopIndex} className="flex items-center gap-8 px-4">
              {marqueeItems.map((label) => (
                <span
                  key={`${loopIndex}-${label}`}
                  className="inline-flex items-center gap-2 tracking-wide"
                >
                  <span>{label}</span>
                  <span className="text-[#ffd1da]">•</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Container className="flex min-h-[var(--header-height)] items-center justify-between gap-2 sm:gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] min-w-0 shrink items-center rounded-[var(--radius-md)] py-1 pr-1 text-[var(--color-ink-primary)]"
        >
          <BrandLogo compact />
        </Link>

        {/* Disable prefetch so 404 recovery does not eagerly prefetch hash targets */}
        <Link
          href="/#preview-catalogue"
          prefetch={false}
          className="crimson-shimmer inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[var(--radius-pill)] bg-[#a30f2d] bg-gradient-to-r from-[#a30f2d] to-[#d92745] px-3 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgb(163_15_45_/_0.28)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgb(163_15_45_/_0.38)] sm:px-5 sm:text-sm"
        >
          <span>
            <span className="hidden min-[380px]:inline">Explore </span>Moods ❤️
          </span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
        </Link>
      </Container>
    </header>
  );
}
