"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { storyCategories } from "@/data/categories";
import { cn } from "@/lib/cn";
import {
  CatalogueCard,
  type PublicCataloguePreviewItem,
} from "@/components/catalogue/CatalogueCard";
import { Button } from "@/components/ui/Button";
import type { StoryCategoryId } from "@/types/catalogue";

export interface CatalogueExplorerProps {
  items: readonly PublicCataloguePreviewItem[];
  initialCategory?: StoryCategoryId | "all";
  initialQuery?: string;
}

export function CatalogueExplorer({
  items,
  initialCategory = "all",
  initialQuery = "",
}: CatalogueExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    StoryCategoryId | "all"
  >(initialCategory);
  const [query, setQuery] = useState(initialQuery);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "all" && item.categoryId !== selectedCategory) {
        return false;
      }
      if (q.length > 0) {
        const text =
          `${item.publicTitle} ${item.description} ${item.contentDescriptor} ${item.id}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [items, query, selectedCategory]);

  function resetFilters() {
    setSelectedCategory("all");
    setQuery("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div
          role="group"
          aria-label="Filter catalogue by story category"
          className="flex snap-x snap-proximity gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "inline-flex min-h-[44px] shrink-0 snap-start cursor-pointer items-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
              selectedCategory === "all"
                ? "border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-[var(--color-ink-inverse)]"
                : "border-[var(--color-border-control)]/50 bg-[var(--color-bg-blush)] text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-brand-tint)]",
            )}
          >
            All Categories ({items.length})
          </button>

          {storyCategories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "inline-flex min-h-[44px] shrink-0 snap-start cursor-pointer items-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                  active
                    ? "border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-[var(--color-ink-inverse)]"
                    : "border-[var(--color-border-control)]/50 bg-[var(--color-bg-blush)] text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-brand-tint)]",
                )}
              >
                {cat.shortName}
              </button>
            );
          })}
        </div>

        <div role="search" className="relative">
          <label htmlFor="catalogue-search" className="sr-only">
            Search placeholder catalogue records
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-secondary)]"
          />
          <input
            id="catalogue-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by story title, theme, or placeholder ID…"
            className="min-h-[48px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-control)] bg-[var(--color-surface-card)] pl-10 pr-10 text-base text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-secondary)]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="absolute right-2 top-1/2 inline-flex min-h-[36px] min-w-[36px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-ink-secondary)] hover:bg-[var(--color-bg-blush)] hover:text-[var(--color-ink-primary)]"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-8 text-center">
          <h2 className="font-serif text-xl font-semibold text-[var(--color-ink-primary)]">
            No preview records match your current filter
          </h2>
          <p className="mx-auto mt-2 max-w-[48ch] text-sm text-[var(--color-ink-secondary)]">
            Adjust your category or search query, or reset all filters to inspect
            all safe placeholder records in the catalogue shell.
          </p>
          <div className="mt-5">
            <Button variant="secondary" onClick={resetFilters}>
              Reset Filters
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <CatalogueCard key={item.id} item={item} headingLevel="h2" />
          ))}
        </div>
      )}
    </div>
  );
}
