import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "./Container";
import { BrandLogo } from "./BrandLogo";
import { NavLinks } from "../navigation/NavLinks";
import { MobileNavDrawer } from "./MobileNavDrawer";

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

        <div className="flex items-center gap-2 lg:gap-4">
          <nav aria-label="Primary" className="hidden lg:block">
            <NavLinks orientation="horizontal" />
          </nav>

          <Link
            href={siteConfig.adminNavEntry.href}
            prefetch={false}
            className="hidden min-h-[44px] items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-ink-inverse)] shadow-[var(--shadow-card)] transition-colors hover:bg-[var(--color-brand-primary-hover)] sm:inline-flex"
          >
            <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{siteConfig.adminNavEntry.label}</span>
          </Link>

          <MobileNavDrawer />
        </div>
      </Container>
    </header>
  );
}
