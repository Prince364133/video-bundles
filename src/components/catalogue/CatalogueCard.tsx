import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Lock } from "lucide-react";
import { getStoryCategoryById } from "@/data/categories";
import { CatalogueStatusBadge } from "@/components/catalogue/CatalogueStatusBadge";
import type { PublicationStatus, StoryCategoryId } from "@/types/catalogue";

export interface PublicCataloguePreviewItem {
  id: string;
  slug: string;
  publicTitle: string;
  description: string;
  categoryId: StoryCategoryId;
  durationLabel: string;
  language: string;
  contentDescriptor: string;
  placeholderImageSrc: string;
  placeholderImageAlt: string;
  publicationStatus: PublicationStatus;
  approvedTerritories: string[];
}

export function CatalogueCard({
  item,
  headingLevel = "h2",
}: {
  item: PublicCataloguePreviewItem;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const category = getStoryCategoryById(item.categoryId);

  return (
    <article className="editorial-card group flex h-full flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)] transition-[transform,box-shadow,border-color] duration-200 ease-out [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[var(--color-brand-secondary)]/55 [@media(hover:hover)]:hover:shadow-[var(--shadow-card-hover)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)]">
        <Image
          src={item.placeholderImageSrc}
          alt={item.placeholderImageAlt}
          width={800}
          height={600}
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
          className="h-full w-full object-cover transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-ink-primary)]/85 px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
          <Lock aria-hidden="true" className="h-3 w-3" />
          Placeholder Preview
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold tabular-nums text-[var(--color-brand-primary)]">
              {item.id}
            </span>
            <CatalogueStatusBadge status={item.publicationStatus} />
          </div>

          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
            {category?.name ?? item.categoryId}
          </p>

          <Heading className="font-serif text-xl font-semibold leading-snug text-[var(--color-ink-primary)]">
            {item.publicTitle}
          </Heading>

          <p className="line-clamp-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {item.description}
          </p>
        </div>

        <div className="mt-5 space-y-3 border-t border-[var(--color-border-subtle)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden="true" className="h-3.5 w-3.5 text-[var(--color-brand-primary)]" />
              {item.durationLabel}
            </span>
            <span>{item.language}</span>
          </div>

          <Link
            href={`/catalogue/${item.slug}`}
            className="inline-flex min-h-[44px] w-full items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] px-4 py-2 text-sm font-semibold text-[var(--color-brand-primary)] transition-colors hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-[var(--color-ink-inverse)]"
          >
            <span>View Preview Template</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </article>
  );
}
