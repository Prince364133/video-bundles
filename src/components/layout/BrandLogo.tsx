import { cn } from "@/lib/cn";

export interface BrandLogoProps {
  compact?: boolean;
  inverse?: boolean;
  className?: string;
}

/**
 * Editorial typographic brand wordmark for Crimson Romance.
 * Uses Newsreader serif + architectural crimson vertical rule.
 */
export function BrandLogo({
  compact = false,
  inverse = false,
  className,
}: BrandLogoProps) {
  return (
    <span
      translate="no"
      className={cn(
        "inline-flex flex-col justify-center border-l-[3px] pl-2.5 leading-none select-none sm:pl-3",
        inverse
          ? "border-[var(--color-ink-rose-light)]"
          : "border-[var(--color-brand-primary)]",
        className,
      )}
    >
      <span
        className={cn(
          "font-serif font-bold tracking-[-0.02em] leading-[1.08]",
          inverse
            ? "text-[var(--color-ink-inverse)]"
            : "text-[var(--color-ink-primary)]",
          compact
            ? "text-[1.05rem] sm:text-[1.28rem]"
            : "text-[1.25rem] sm:text-[1.45rem]",
        )}
      >
        Crimson{" "}
        <span
          className={cn(
            "font-semibold italic",
            inverse
              ? "text-[var(--color-ink-rose-light)]"
              : "text-[var(--color-brand-primary)]",
          )}
        >
          Romance
        </span>
      </span>

      <span className="mt-1 flex items-center gap-1.5 leading-none">
        <span
          aria-hidden="true"
          className={cn(
            "h-[2px] w-3 rounded-full",
            inverse
              ? "bg-[var(--color-ink-rose-light)]"
              : "bg-[var(--color-brand-primary)]",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "h-[2px] w-1.5 rounded-full",
            inverse
              ? "bg-[var(--color-ink-inverse)]/70"
              : "bg-[var(--color-brand-secondary)]",
          )}
        />
        <span
          className={cn(
            "font-sans text-[9px] font-bold uppercase tracking-[0.16em] sm:text-[10px]",
            inverse
              ? "text-[var(--color-ink-rose-light)]"
              : "text-[var(--color-brand-primary)]",
          )}
        >
          Preview • Under Review
        </span>
      </span>
    </span>
  );
}
