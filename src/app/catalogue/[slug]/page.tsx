import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Clock, Globe, Lock, ShieldAlert } from "lucide-react";
import { readStoreSnapshot } from "@/lib/server/store";
import { getStoryCategoryById } from "@/data/categories";
import { canExposeMediaPlayback } from "@/lib/catalogue-governance";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { CatalogueStatusBadge } from "@/components/catalogue/CatalogueStatusBadge";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const snapshot = readStoreSnapshot();
  const record = snapshot.catalogue.find((item) => item.slug === slug);

  if (!record || record.removalStatus !== "ACTIVE") {
    return buildPageMetadata({
      title: "Preview Record Unavailable",
      description: "Requested preview template could not be found.",
      path: `/catalogue/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `${record.publicTitle} — Preview Template`,
    description: record.description,
    path: `/catalogue/${record.slug}`,
  });
}

export default async function CatalogueDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const snapshot = readStoreSnapshot();
  const record = snapshot.catalogue.find(
    (item) =>
      item.slug === slug &&
      item.removalStatus === "ACTIVE" &&
      item.publicationStatus !== "REJECTED" &&
      item.publicationStatus !== "SUSPENDED" &&
      item.publicationStatus !== "REMOVED",
  );

  if (!record) {
    notFound();
  }

  const category = getStoryCategoryById(record.categoryId);
  const mediaEnabled = canExposeMediaPlayback(record);
  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Catalogue Shell", href: "/catalogue" },
    { label: record.publicTitle },
  ] as const;

  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />

      <Container className="space-y-8">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] shadow-[var(--shadow-card)]">
              <Image
                src={record.placeholderImageSrc}
                alt={record.placeholderImageAlt}
                width={1000}
                height={750}
                priority
                sizes="(max-width: 1024px) 100vw, 680px"
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </div>

            {/* Clearly marked disabled media placeholder */}
            <Card tone="blush">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="warning" icon={<Lock className="h-3.5 w-3.5" />}>
                    Media Playback Disabled
                  </Badge>
                  <span className="font-mono text-xs text-[var(--color-ink-secondary)]">
                    Template ID: {record.id}
                  </span>
                </div>
                <h2 className="pt-2 font-serif text-xl font-semibold text-[var(--color-ink-primary)]">
                  Future Media Player Placeholder
                </h2>
              </CardHeader>
              <CardBody>
                <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  {mediaEnabled
                    ? "Authorized playback."
                    : "Video playback and public media URLs are disabled in this preview. Access may only be considered after written legal clearance, rights verification, performer consent validation, and written hosting-provider approval."}
                </p>
              </CardBody>
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-3 border-b border-[var(--color-border-subtle)] pb-5">
              <div className="flex flex-wrap items-center gap-2">
                <CatalogueStatusBadge status={record.publicationStatus} />
                <Badge tone="brand">Safe Placeholder Record</Badge>
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-brand-primary)]">
                {category?.name ?? record.categoryId}
              </p>
              <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
                {record.publicTitle}
              </h1>
              <p className="text-base leading-relaxed text-[var(--color-ink-secondary)]">
                {record.description}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-4 text-sm">
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5 text-[var(--color-brand-primary)]" />
                  Format Status
                </dt>
                <dd className="mt-1 font-medium text-[var(--color-ink-primary)]">
                  {record.durationLabel}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
                  <Globe aria-hidden="true" className="h-3.5 w-3.5 text-[var(--color-brand-primary)]" />
                  Language
                </dt>
                <dd className="mt-1 font-medium text-[var(--color-ink-primary)]">
                  {record.language}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
                  Content Descriptor
                </dt>
                <dd className="mt-1 font-medium text-[var(--color-ink-primary)]">
                  {record.contentDescriptor}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
                  Approved Territories
                </dt>
                <dd className="mt-1 font-mono text-xs text-[var(--color-ink-primary)]">
                  {record.approvedTerritories.length > 0
                    ? record.approvedTerritories.join(", ")
                    : "None cleared yet (Preview Only)"}
                </dd>
              </div>
            </dl>

            {/* Disabled Commerce Placeholder */}
            <Alert tone="warning" title="Commerce Placeholder — Purchasing Disabled">
              Checkout and pricing offers are disabled during pre-clearance
              review. No payment processor is active for this preview.
            </Alert>

            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/catalogue" variant="secondary">
                Back to Catalogue Shell
              </ButtonLink>
              <ButtonLink
                href={`/legal-notices?content=${encodeURIComponent(record.id)}`}
                variant="ghost"
              >
                <ShieldAlert aria-hidden="true" className="h-4 w-4" />
                <span>Report or Request Removal</span>
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </SectionWrapper>
  );
}
