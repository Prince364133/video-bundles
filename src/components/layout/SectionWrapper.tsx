import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SectionSurface = "canvas" | "blush" | "subtle" | "card" | "crimson" | "wine";

const surfaceStyles: Record<SectionSurface, string> = {
  canvas: "bg-[var(--color-bg-canvas)] text-[var(--color-ink-primary)]",
  blush: "bg-[var(--color-bg-blush)] text-[var(--color-ink-primary)]",
  subtle: "bg-[var(--color-bg-blush)] text-[var(--color-ink-primary)]",
  card: "bg-[var(--color-surface-card)] text-[var(--color-ink-primary)]",
  crimson:
    "crimson-surface-scope bg-[var(--color-brand-primary)] bg-gradient-to-br from-[#7a0b22] via-[#a30f2d] to-[#b51435] text-[var(--color-ink-inverse)]",
  wine: "crimson-surface-scope bg-[var(--color-brand-wine)] bg-gradient-to-b from-[#4a0716] via-[#5e091a] to-[#3f0512] text-[var(--color-ink-inverse-blush)]",
};

export interface SectionWrapperProps {
  id?: string;
  surface?: SectionSurface;
  spacing?: "compact" | "default" | "spacious";
  ariaLabelledBy?: string;
  children: ReactNode;
  className?: string;
}

const spacingStyles = {
  compact: "py-8 sm:py-12",
  default: "py-10 sm:py-16",
  spacious: "pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20",
};

export function SectionWrapper({
  id,
  surface = "canvas",
  spacing = "default",
  ariaLabelledBy,
  children,
  className,
}: SectionWrapperProps) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "overflow-x-clip",
        surfaceStyles[surface],
        spacingStyles[spacing],
        className,
      )}
    >
      {children}
    </section>
  );
}
