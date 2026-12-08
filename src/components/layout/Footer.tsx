import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Container } from "./Container";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] text-[var(--color-ink-primary)]">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-[var(--color-ink-primary)]"
            >
              <BrandLogo />
            </Link>
            <p className="max-w-[44ch] text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              {siteConfig.description}
            </p>
            <div className="space-y-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-3.5 text-xs text-[var(--color-ink-secondary)]">
              <p>
                <span className="font-semibold text-[var(--color-ink-primary)]">
                  Platform Status:
                </span>{" "}
                {siteConfig.previewStatusLabel}
              </p>
              <p>
                <span className="font-semibold text-[var(--color-ink-primary)]">
                  Support Email:
                </span>{" "}
                {siteConfig.supportEmail ??
                  "Pending owner confirmation via /contact"}
              </p>
              <p>
                <span className="font-semibold text-[var(--color-ink-primary)]">
                  Legal Entity:
                </span>{" "}
                {siteConfig.legalEntityName ??
                  "Pending legal entity confirmation (Preview Only)"}
              </p>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
            {siteConfig.footerColumns.map((column) => (
              <div key={column.heading} className="space-y-3">
                <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary)]">
                  {column.heading}
                </h2>
                <ul className="space-y-1">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        prefetch={link.href === "/admin" ? false : undefined}
                        className="inline-flex min-h-[40px] items-center text-sm text-[var(--color-ink-primary)] underline-offset-4 hover:text-[var(--color-brand-primary)] hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--color-border-subtle)] pt-6 text-xs text-[var(--color-ink-secondary)] sm:flex-row sm:items-center sm:justify-between">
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
