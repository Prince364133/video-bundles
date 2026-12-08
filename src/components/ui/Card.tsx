import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface CardProps {
  children: ReactNode;
  interactive?: boolean;
  tone?: "default" | "blush" | "subtle" | "crimson" | "wine";
  className?: string;
}

const cardToneStyles = {
  default:
    "bg-[var(--color-surface-card)] text-[var(--color-ink-primary)] border-[var(--color-border-subtle)]",
  blush:
    "bg-[var(--color-bg-blush)] text-[var(--color-ink-primary)] border-[var(--color-border-subtle)]",
  subtle:
    "bg-[var(--color-bg-blush)] text-[var(--color-ink-primary)] border-[var(--color-border-subtle)]",
  crimson:
    "bg-[var(--color-brand-primary)] text-[var(--color-ink-inverse)] border-[var(--color-brand-primary-hover)]",
  wine:
    "bg-[var(--color-brand-wine)] text-[var(--color-ink-inverse-blush)] border-[var(--color-brand-primary)]",
};

export function Card({
  children,
  interactive = false,
  tone = "default",
  className,
}: CardProps) {
  return (
    <div
      className={cn(
        "editorial-card rounded-[var(--radius-lg)] border p-6 shadow-[var(--shadow-card)]",
        cardToneStyles[tone],
        interactive &&
          "transition-[transform,box-shadow,border-color] duration-200 ease-out [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-[var(--shadow-card-hover)] [@media(hover:hover)]:hover:border-[var(--color-brand-secondary)]/50",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("mb-4 space-y-1.5", className)}>{children}</div>;
}

export function CardBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("space-y-3", className)}>{children}</div>;
}

export function CardFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-5 border-t border-[var(--color-border-subtle)] pt-4",
        className,
      )}
    >
      {children}
    </div>
  );
}
