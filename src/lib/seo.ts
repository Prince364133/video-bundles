import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  noIndex?: boolean;
}

/**
 * Generates consistent, self-canonicalized Next.js Metadata across every route.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${siteConfig.brandName}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      type: "website",
      locale: siteConfig.locale,
      siteName: siteConfig.brandName,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${siteConfig.brandName} — ${siteConfig.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
  };
}

/**
 * Escapes `<` to prevent inline script tag breakout in JSON-LD output.
 */
export function serializeJsonLd(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}

export function buildOrganizationSchema(): Record<string, unknown> {
  const base: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.brandName,
    url: siteConfig.siteUrl,
    description: siteConfig.description,
    logo: `${siteConfig.siteUrl}/icon.svg`,
  };

  if (siteConfig.supportEmail) {
    base.contactPoint = {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: siteConfig.supportEmail,
      availableLanguage: ["English"],
    };
  }

  return base;
}

export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.brandName,
    url: siteConfig.siteUrl,
    description: siteConfig.description,
    inLanguage: siteConfig.language,
  };
}

export function buildCollectionPageSchema(
  itemCount: number,
  description: string,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${siteConfig.brandName} — Preview Catalogue Shell`,
    url: `${siteConfig.siteUrl}/catalogue`,
    description,
    numberOfItems: itemCount,
    inLanguage: siteConfig.language,
  };
}

export function buildBreadcrumbSchema(
  items: readonly { label: string; href?: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => {
      const element: Record<string, unknown> = {
        "@type": "ListItem",
        position: idx + 1,
        name: item.label,
      };
      if (item.href) {
        element.item =
          item.href === "/"
            ? siteConfig.siteUrl
            : `${siteConfig.siteUrl}${item.href}`;
      }
      return element;
    }),
  };
}
