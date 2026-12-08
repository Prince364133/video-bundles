import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Container } from "./Container";
import { BrandLogo } from "./BrandLogo";

export function Header() {
  return (
    <header className="sticky top-0 z-[var(--z-header)] border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/95 backdrop-blur-sm">
      <div className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] px-4 py-1.5 text-center text-xs font-medium text-[var(--color-brand-primary)]">
        {siteConfig.previewStatusLabel} • Commerce &amp; public playback disabled
      </div>

      <Container className="flex min-h-[var(--header-height)] items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] shrink-0 items-center rounded-[var(--radius-md)] py-1 pr-1 text-[var(--color-ink-primary)]"
        >
          <BrandLogo compact />
        </Link>

        <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--color-brand-primary)]">
          Under Review
        </span>
      </Container>
    </header>
  );
}
