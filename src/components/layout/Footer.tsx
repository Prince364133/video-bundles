import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Container } from "./Container";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="crimson-surface-scope border-t-4 border-[#d92745] bg-[#4a0716] bg-gradient-to-b from-[#5e091a] to-[#350511] text-[var(--color-ink-inverse)]">
      <Container className="py-12 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 space-y-4 lg:col-span-6">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-[var(--color-ink-inverse)]"
            >
              <BrandLogo inverse />
            </Link>
            <p className="max-w-[48ch] text-sm leading-relaxed text-[var(--color-ink-rose-light)]">
              {siteConfig.description}
            </p>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <div className="space-y-2 rounded-[var(--radius-xl)] border border-white/20 bg-[#350511] p-5 text-xs text-[var(--color-ink-rose-light)] shadow-[var(--shadow-card)]">
              <p>
                <span className="font-semibold text-white">
                  Platform Status:
                </span>{" "}
                {siteConfig.previewStatusLabel}
              </p>
              <p>
                <span className="font-semibold text-white">
                  Legal Entity:
                </span>{" "}
                {siteConfig.legalEntityName ??
                  "Pending legal entity confirmation (Preview Only)"}
              </p>
              <p>
                <span className="font-semibold text-white">
                  Preview Scope:
                </span>{" "}
                Single-page editorial showcase only. No accounts, payment
                checkout, or video playback are active.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/20 pt-6 text-xs text-[var(--color-ink-rose-light)] sm:flex-row sm:items-center sm:justify-between">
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
