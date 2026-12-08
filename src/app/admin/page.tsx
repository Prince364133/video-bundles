import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdminSession, hasRequiredRole } from "@/lib/auth";
import { INTEGRATION_PLACEHOLDERS } from "@/lib/commerce-lock";
import { readStoreSnapshot } from "@/lib/server/store";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Catalogue Governance Console",
  description:
    "Restricted administrative interface for catalogue compliance review, state transitions, and audit logging.",
  path: "/admin",
  noIndex: true,
});

export default async function AdminPage() {
  const session = await getCurrentAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const snapshot = readStoreSnapshot();
  const canInspectRestricted = hasRequiredRole(session, [
    "ADMIN",
    "LEGAL_REVIEWER",
  ]);

  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container className="space-y-6">
        <AdminConsoleClient
          user={{
            userId: session.userId,
            email: session.email,
            displayName: session.displayName,
            role: session.role,
          }}
          initialItems={snapshot.catalogue}
          initialAuditEvents={snapshot.auditEvents.slice(0, 50)}
          initialRestrictedDocs={
            canInspectRestricted ? snapshot.restrictedDocs : []
          }
          initialLegalReports={
            canInspectRestricted ? snapshot.legalReports : []
          }
          integrationPlaceholders={INTEGRATION_PLACEHOLDERS}
        />
      </Container>
    </SectionWrapper>
  );
}
