"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

export interface NavLinksProps {
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
}

export function NavLinks({
  orientation = "horizontal",
  onNavigate,
}: NavLinksProps) {
  const pathname = usePathname();

  return (
    <ul
      className={cn(
        "flex",
        orientation === "horizontal"
          ? "flex-row items-center gap-1 lg:gap-1.5"
          : "flex-col gap-1.5",
      )}
    >
      {siteConfig.primaryNav.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-[background-color,color] duration-150",
                orientation === "vertical" && "w-full justify-between text-base",
                isActive
                  ? "bg-[var(--color-surface-brand-tint)] font-semibold text-[var(--color-brand-primary)] underline decoration-[var(--color-brand-primary)] decoration-2 underline-offset-4"
                  : "text-[var(--color-ink-primary)] hover:bg-[var(--color-bg-blush)] hover:text-[var(--color-brand-primary)]",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
