import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  tone = "light",
  className,
}: {
  items: readonly BreadcrumbItem[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const isDark = tone === "dark";

  return (
    <nav aria-label="Breadcrumb" className={cn("mb-4", className)}>
      <ol
        className={cn(
          "flex flex-wrap items-center gap-1.5 text-sm",
          isDark
            ? "text-[#FFF7F7]/85"
            : "text-[var(--color-ink-secondary)]",
        )}
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li
              key={`${item.label}-${idx}`}
              className="inline-flex items-center gap-1.5"
            >
              {idx > 0 ? (
                <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              ) : null}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    "font-medium",
                    isDark ? "text-white" : "text-[var(--color-ink-primary)]",
                  )}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className={cn(
                    "inline-flex min-h-[32px] items-center underline-offset-4 hover:underline",
                    isDark
                      ? "text-[var(--color-ink-rose-light)] hover:text-white"
                      : "hover:text-[var(--color-brand-primary)]",
                  )}
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
