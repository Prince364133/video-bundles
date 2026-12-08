import type { Metadata } from "next";
import { readStoreSnapshot } from "@/lib/server/store";
import { getStoryCategoryById } from "@/data/categories";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import {
  CatalogueExplorer,
} from "@/components/catalogue/CatalogueExplorer";
import type { PublicCataloguePreviewItem } from "@/components/catalogue/CatalogueCard";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
  buildPageMetadata,
} from "@/lib/seo";
import type { StoryCategoryId } from "@/types/catalogue";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Catalogue Shell — Preview Under Review",
  description:
    "Browse safe placeholder content records in the Crimson Romance preview catalogue shell while legal, rights, and provider reviews remain pending.",
  path: "/catalogue",
});

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Catalogue Shell" },
] as const;

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const snapshot = readStoreSnapshot();

  // Never expose suspended, removed, rejected, or internal compliance fields publicly.
  const publicItems: PublicCataloguePreviewItem[] = snapshot.catalogue
    .filter(
      (record) =>
        record.removalStatus === "ACTIVE" &&
        record.publicationStatus !== "REJECTED" &&
        record.publicationStatus !== "SUSPENDED" &&
        record.publicationStatus !== "REMOVED",
    )
    .map((record) => ({
      id: record.id,
      slug: record.slug,
      publicTitle: record.publicTitle,
      description: record.description,
      categoryId: record.categoryId,
      durationLabel: record.durationLabel,
      language: record.language,
      contentDescriptor: record.contentDescriptor,
      placeholderImageSrc: record.placeholderImageSrc,
      placeholderImageAlt: record.placeholderImageAlt,
      publicationStatus: record.publicationStatus,
      approvedTerritories: record.approvedTerritories,
    }));

  const validCategory =
    params.category && getStoryCategoryById(params.category)
      ? (params.category as StoryCategoryId)
      : "all";

  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />
      <JsonLd
        data={buildCollectionPageSchema(
          publicItems.length,
          "Safe placeholder catalogue shell under legal and licensing review.",
        )}
      />

      <Container className="space-y-8">
        <Breadcrumbs items={breadcrumbItems} />

        <header className="space-y-4 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-6 sm:p-8">
          <Badge tone="brand">Catalogue Shell • Safe Placeholders Only</Badge>
          <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
            Preview Catalogue Shell
          </h1>
          <p className="max-w-[65ch] text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Explore the structure of our upcoming romantic and relationship
            editorial experiences. Every record shown below is a non-explicit
            placeholder under review—with no live streaming, public media links,
            or checkout active.
          </p>

          <Alert tone="info" title="Commerce & Publishing Disabled">
            Public video playback and payment transactions are disabled pending
            documented legal counsel clearance, distribution rights, performer
            consent verification, and written hosting/payment approvals.
          </Alert>
        </header>

        <CatalogueExplorer
          items={publicItems}
          initialCategory={validCategory}
          initialQuery={params.q ?? ""}
        />
      </Container>
    </SectionWrapper>
  );
}
