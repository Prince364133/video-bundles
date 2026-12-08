import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getConfiguredAdminAccounts,
  getCurrentAdminSession,
  getSessionSecret,
} from "@/lib/auth";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Governance Sign In",
  description:
    "Restricted authentication portal for catalogue governance, legal review, and compliance administration.",
  path: "/admin/login",
  noIndex: true,
});

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const existingSession = await getCurrentAdminSession();
  if (existingSession) {
    redirect("/admin");
  }

  const params = await searchParams;
  const authConfigured =
    Boolean(getSessionSecret()) && getConfiguredAdminAccounts().length > 0;

  return (
    <SectionWrapper surface="blush" spacing="spacious">
      <Container variant="reading" className="max-w-lg space-y-6">
        <div className="space-y-3 text-center">
          <Badge tone="brand">Restricted Access</Badge>
          <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
            Catalogue Governance Sign In
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            Access requires an authorized role (<code>ADMIN</code>,{" "}
            <code>LEGAL_REVIEWER</code>, <code>CATALOGUE_EDITOR</code>, or{" "}
            <code>VIEWER</code>).
          </p>
        </div>

        <AdminLoginForm
          nextPath={params.next ?? "/admin"}
          authConfigured={authConfigured}
        />
      </Container>
    </SectionWrapper>
  );
}
