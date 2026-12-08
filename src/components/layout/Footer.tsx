import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Container } from "./Container";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] text-[var(--color-ink-primary)]">
      <Container className="py-12 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-6">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-[var(--color-ink-primary)]"
            >
              <BrandLogo />
            </Link>
            <p className="max-w-[48ch] text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              {siteConfig.description}
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4 text-xs text-[var(--color-ink-secondary)]">
              <p>
                <span className="font-semibold text-[var(--color-ink-primary)]">
                  Platform Status:
                </span>{" "}
                {siteConfig.previewStatusLabel}
              </p>
              <p>
                <span className="font-semibold text-[var(--color-ink-primary)]">
                  Legal Entity:
                </span>{" "}
                {siteConfig.legalEntityName ??
                  "Pending legal entity confirmation (Preview Only)"}
              </p>
              <p>
                <span className="font-semibold text-[var(--color-ink-primary)]">
                  Preview Scope:
                </span>{" "}
                Single-page editorial preview only. No accounts, payment
                checkout, or public video playback are active.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-[var(--color-border-subtle)] pt-6 text-xs text-[var(--color-ink-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            {siteConfig.brandName} ({siteConfig.brandNotice}) • Operated from{" "}
            {siteConfig.operatorLocation}.
          </p>
          <p>
            Non-transactional preview: no payments, public video streams, or
            explicit content are live.
          </p>
        </div>
      </Container>
    </footer>
  );
}
