"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { NavLinks } from "@/components/navigation/NavLinks";
import { BrandLogo } from "@/components/layout/BrandLogo";

/**
 * Accessible native <dialog> mobile navigation drawer (< 1024px)
 * supporting Escape dismissal, backdrop click close, and focus restoration.
 */
export function MobileNavDrawer() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
      triggerRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="mobile-nav-drawer"
        onClick={() => setIsOpen(true)}
        className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-3 py-2 text-sm font-medium text-[var(--color-ink-primary)] transition-colors hover:bg-[var(--color-bg-blush)] lg:hidden"
      >
        <Menu aria-hidden="true" className="h-5 w-5 text-[var(--color-brand-primary)]" />
        <span className="sr-only sm:not-sr-only">Menu</span>
      </button>

      <dialog
        id="mobile-nav-drawer"
        ref={dialogRef}
        aria-label="Mobile navigation"
        onCancel={(e) => {
          e.preventDefault();
          setIsOpen(false);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setIsOpen(false);
          }
        }}
        className="drawer-dialog fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-xs border-l border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-0 text-[var(--color-ink-primary)] shadow-[var(--shadow-drawer)] backdrop:bg-[#251d20]/50"
      >
        {isOpen ? (
          <div className="flex h-full flex-col justify-between p-5">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-4">
                <BrandLogo compact />
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-brand-tint)]"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>

              <nav aria-label="Mobile navigation links">
                <NavLinks orientation="vertical" onNavigate={() => setIsOpen(false)} />
              </nav>
            </div>

            <div className="space-y-3 border-t border-[var(--color-border-subtle)] pt-4">
              <Link
                href={siteConfig.adminNavEntry.href}
                prefetch={false}
                onClick={() => setIsOpen(false)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-brand-primary)] bg-[var(--color-surface-brand-tint)] px-4 py-2.5 text-sm font-semibold text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-[var(--color-ink-inverse)]"
              >
                <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                <span>{siteConfig.adminNavEntry.label}</span>
              </Link>
              <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                {siteConfig.previewStatusLabel}
              </p>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
