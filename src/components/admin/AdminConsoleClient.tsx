"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  FileLock2,
  History,
  Lock,
  LogOut,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { storyCategories } from "@/data/categories";
import {
  canApproveCatalogueRecord,
  getMissingApprovalRequirements,
  isRecordPublishable,
} from "@/lib/catalogue-governance";
import type { DisabledIntegrationBoundary } from "@/lib/commerce-lock";
import { cn } from "@/lib/cn";
import { CatalogueStatusBadge } from "@/components/catalogue/CatalogueStatusBadge";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input, Select, Textarea } from "@/components/ui/FormControls";
import {
  PUBLICATION_STATUSES,
  type AdminRole,
  type AgeVerificationStatus,
  type AuditEvent,
  type CatalogueRecord,
  type ConsentDocStatus,
  type HostingApprovalStatus,
  type LegalReportRecord,
  type LegalReviewStatus,
  type PublicationStatus,
  type RestrictedDocType,
  type RestrictedDocumentRecord,
  type RightsDocStatus,
  type StoryCategoryId,
} from "@/types/catalogue";

interface AdminUserSummary {
  userId: string;
  email: string;
  displayName: string;
  role: AdminRole;
}

export interface AdminConsoleClientProps {
  user: AdminUserSummary;
  initialItems: CatalogueRecord[];
  initialAuditEvents: AuditEvent[];
  initialRestrictedDocs: RestrictedDocumentRecord[];
  initialLegalReports: LegalReportRecord[];
  integrationPlaceholders: readonly DisabledIntegrationBoundary[];
}

type AdminTab = "catalogue" | "documents" | "audit" | "reports" | "integrations";

export function AdminConsoleClient({
  user,
  initialItems,
  initialAuditEvents,
  initialRestrictedDocs,
  initialLegalReports,
  integrationPlaceholders,
}: AdminConsoleClientProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("catalogue");
  const [items, setItems] = useState<CatalogueRecord[]>(initialItems);
  const [auditEvents, setAuditEvents] =
    useState<AuditEvent[]>(initialAuditEvents);
  const [restrictedDocs, setRestrictedDocs] = useState<
    RestrictedDocumentRecord[]
  >(initialRestrictedDocs);
  const [statusFilter, setStatusFilter] = useState<PublicationStatus | "ALL">(
    "ALL",
  );
  const [selectedId, setSelectedId] = useState<string>(
    initialItems[0]?.id ?? "",
  );
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // Create record state
  const [newInternalTitle, setNewInternalTitle] = useState("");
  const [newPublicTitle, setNewPublicTitle] = useState("");
  const [newSource, setNewSource] = useState("");
  const [newCategory, setNewCategory] = useState<StoryCategoryId>(
    "romantic-narratives",
  );
  const [newDescription, setNewDescription] = useState("");
  const [creating, setCreating] = useState(false);

  // Transition state
  const [transitionTarget, setTransitionTarget] =
    useState<PublicationStatus>("UNDER_REVIEW");
  const [transitionReason, setTransitionReason] = useState("");
  const [transitioning, setTransitioning] = useState(false);

  // Compliance edit state
  const [savingCompliance, setSavingCompliance] = useState(false);

  // Restricted doc upload state
  const [docType, setDocType] = useState<RestrictedDocType>("RIGHTS_LICENSE");
  const [docCode, setDocCode] = useState("");
  const [docSummary, setDocSummary] = useState("");
  const [docReadPreview, setDocReadPreview] =
    useState<RestrictedDocumentRecord | null>(null);

  const canCreate = user.role === "ADMIN" || user.role === "CATALOGUE_EDITOR";
  const canVerifyCompliance =
    user.role === "ADMIN" || user.role === "LEGAL_REVIEWER";

  const selectedItem =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  const filteredItems = items.filter((item) =>
    statusFilter === "ALL" ? true : item.publicationStatus === statusFilter,
  );

  async function refreshAuditAndDocs() {
    try {
      const res = await fetch("/api/admin/catalogue", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as {
          items?: CatalogueRecord[];
          auditEvents?: AuditEvent[];
          restrictedDocs?: RestrictedDocumentRecord[];
        };
        if (json.items) setItems(json.items);
        if (json.auditEvents) setAuditEvents(json.auditEvents);
        if (json.restrictedDocs) setRestrictedDocs(json.restrictedDocs);
      }
    } catch {
      // Ignore silent refresh error
    }
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional full navigation to clear Next.js Router Cache after session cookie change
    window.location.assign("/admin/login");
  }

  async function handleCreateDraft(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    setCreating(true);
    try {
      const res = await fetch("/api/admin/catalogue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          internalTitle: newInternalTitle,
          publicTitle: newPublicTitle || newInternalTitle,
          contentSource: newSource,
          categoryId: newCategory,
          description: newDescription,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: CatalogueRecord;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.item) {
        setFeedback({
          tone: "error",
          message: json.error ?? "Failed to create draft catalogue record.",
        });
        return;
      }
      setNewInternalTitle("");
      setNewPublicTitle("");
      setNewSource("");
      setNewDescription("");
      setSelectedId(json.item.id);
      setFeedback({
        tone: "success",
        message: `Created ${json.item.id} in default DRAFT state.`,
      });
      await refreshAuditAndDocs();
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdateCompliance(
    recordId: string,
    patch: Partial<{
      rightsDocumentationStatus: RightsDocStatus;
      performerAgeVerificationStatus: AgeVerificationStatus;
      consentDocumentStatus: ConsentDocStatus;
      legalReviewStatus: LegalReviewStatus;
      hostingProviderApprovalStatus: HostingApprovalStatus;
      approvedTerritories: string[];
    }>,
  ) {
    setFeedback(null);
    setSavingCompliance(true);
    try {
      const res = await fetch(`/api/admin/catalogue/${encodeURIComponent(recordId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: CatalogueRecord;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.item) {
        setFeedback({
          tone: "error",
          message: json.error ?? "Failed to update compliance fields.",
        });
        return;
      }
      setFeedback({
        tone: "info",
        message: `Updated compliance record for ${json.item.id}.`,
      });
      await refreshAuditAndDocs();
    } finally {
      setSavingCompliance(false);
    }
  }

  async function handleTransition(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedItem) return;
    setFeedback(null);
    setTransitioning(true);
    try {
      const res = await fetch(
        `/api/admin/catalogue/${encodeURIComponent(selectedItem.id)}/transition`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nextStatus: transitionTarget,
            reason: transitionReason,
          }),
        },
      );
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: CatalogueRecord;
        error?: string;
        missingRequirements?: string[];
      };

      if (!res.ok || !json.ok) {
        const missingList = json.missingRequirements?.length
          ? ` Blockers: ${json.missingRequirements.join(" ")}`
          : "";
        setFeedback({
          tone: "error",
          message: `${json.error ?? "Transition blocked."}${missingList}`,
        });
        await refreshAuditAndDocs();
        return;
      }

      setTransitionReason("");
      setFeedback({
        tone: "success",
        message: `Transitioned ${selectedItem.id} to ${transitionTarget}.`,
      });
      await refreshAuditAndDocs();
    } finally {
      setTransitioning(false);
    }
  }

  async function handleRegisterDocument(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedItem) return;
    setFeedback(null);
    const res = await fetch("/api/admin/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contentId: selectedItem.id,
        docType,
        referenceCode: docCode,
        summary: docSummary,
      }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      document?: RestrictedDocumentRecord;
      error?: string;
    };
    if (!res.ok || !json.ok || !json.document) {
      setFeedback({
        tone: "error",
        message: json.error ?? "Could not save restricted document metadata.",
      });
      return;
    }
    setDocCode("");
    setDocSummary("");
    setFeedback({
      tone: "success",
      message: `Registered restricted evidence ${json.document.id} for ${selectedItem.id}.`,
    });
    await refreshAuditAndDocs();
  }

  async function handleReadRestrictedDoc(docId: string) {
    setFeedback(null);
    const res = await fetch(`/api/admin/documents/${encodeURIComponent(docId)}`, {
      cache: "no-store",
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      document?: RestrictedDocumentRecord;
      error?: string;
    };
    if (!res.ok || !json.ok || !json.document) {
      setFeedback({
        tone: "error",
        message: json.error ?? "Access denied.",
      });
      return;
    }
    setDocReadPreview(json.document);
    await refreshAuditAndDocs();
  }

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: "catalogue", label: `Catalogue (${items.length})` },
    { id: "documents", label: "Restricted Documents" },
    { id: "audit", label: `Audit Log (${auditEvents.length})` },
    { id: "reports", label: `Legal Reports (${initialLegalReports.length})` },
    { id: "integrations", label: "Disabled Integrations" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
              Role: {user.role}
            </Badge>
            <span className="font-mono text-xs text-[var(--color-ink-secondary)]">
              {user.email}
            </span>
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--color-ink-primary)] sm:text-3xl">
            Catalogue Compliance &amp; Governance Console
          </h1>
        </div>

        <Button variant="secondary" size="sm" onClick={handleSignOut}>
          <LogOut aria-hidden="true" className="h-4 w-4" />
          <span>Sign Out</span>
        </Button>
      </div>

      {feedback ? (
        <Alert tone={feedback.tone} title="Governance Update">
          {feedback.message}
        </Alert>
      ) : null}

      <div
        role="tablist"
        aria-label="Admin console sections"
        className="flex gap-1 overflow-x-auto border-b border-[var(--color-border-subtle)]"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap border-b-[3px] px-4 py-2 text-sm font-medium transition-colors",
                active
                  ? "border-[var(--color-brand-primary)] bg-[var(--color-surface-brand-tint)]/60 font-semibold text-[var(--color-brand-primary)]"
                  : "border-transparent text-[var(--color-ink-secondary)] hover:bg-[var(--color-bg-blush)] hover:text-[var(--color-ink-primary)]",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "catalogue" ? (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="flex flex-wrap gap-1.5">
              {(["ALL", ...PUBLICATION_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "min-h-[36px] cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] font-semibold",
                    statusFilter === status
                      ? "border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white"
                      : "border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] text-[var(--color-ink-primary)] hover:bg-[var(--color-bg-blush)]",
                  )}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {filteredItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      "w-full cursor-pointer rounded-[var(--radius-lg)] border p-4 text-left transition-colors",
                      isSelected
                        ? "border-[var(--color-brand-primary)] bg-[var(--color-surface-brand-tint)]/45"
                        : "border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] hover:bg-[var(--color-bg-blush)]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--color-brand-primary)]">
                        {item.id}
                      </span>
                      <CatalogueStatusBadge status={item.publicationStatus} />
                    </div>
                    <p className="mt-1.5 font-serif text-base font-semibold text-[var(--color-ink-primary)]">
                      {item.internalTitle}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                      Source: {item.contentSource} • Removal:{" "}
                      {item.removalStatus}
                    </p>
                  </button>
                );
              })}
            </div>

            {canCreate ? (
              <Card tone="blush">
                <CardHeader>
                  <h2 className="flex items-center gap-2 font-serif text-lg font-semibold">
                    <Plus aria-hidden="true" className="h-4 w-4 text-[var(--color-brand-primary)]" />
                    <span>Create New Record (Defaults to DRAFT)</span>
                  </h2>
                </CardHeader>
                <CardBody>
                  <form onSubmit={handleCreateDraft} className="space-y-3">
                    <Input
                      id="new-internal-title"
                      label="Internal Title"
                      required
                      value={newInternalTitle}
                      onChange={(e) => setNewInternalTitle(e.target.value)}
                    />
                    <Input
                      id="new-public-title"
                      label="Public Preview Title"
                      value={newPublicTitle}
                      onChange={(e) => setNewPublicTitle(e.target.value)}
                    />
                    <Input
                      id="new-source"
                      label="Content Source / Licensor"
                      required
                      value={newSource}
                      onChange={(e) => setNewSource(e.target.value)}
                    />
                    <Select
                      id="new-category"
                      label="Category"
                      value={newCategory}
                      options={storyCategories.map((c) => ({
                        value: c.id,
                        label: c.name,
                      }))}
                      onChange={(e) =>
                        setNewCategory(e.target.value as StoryCategoryId)
                      }
                    />
                    <Textarea
                      id="new-description"
                      label="Description"
                      rows={3}
                      required
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                    />
                    <Button type="submit" fullWidth disabled={creating}>
                      {creating ? "Creating Draft…" : "Create Record (DRAFT)"}
                    </Button>
                  </form>
                </CardBody>
              </Card>
            ) : null}
          </div>

          <div className="space-y-6 lg:col-span-7">
            {selectedItem ? (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--color-brand-primary)]">
                      {selectedItem.id} • {selectedItem.slug}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <CatalogueStatusBadge
                        status={selectedItem.publicationStatus}
                      />
                      <Badge
                        tone={
                          isRecordPublishable(selectedItem)
                            ? "success"
                            : "warning"
                        }
                      >
                        {isRecordPublishable(selectedItem)
                          ? "Eligible (Platform Locked)"
                          : "Not Publishable"}
                      </Badge>
                    </div>
                  </div>
                  <h2 className="pt-2 font-serif text-2xl font-semibold text-[var(--color-ink-primary)]">
                    {selectedItem.internalTitle}
                  </h2>
                  <p className="text-sm text-[var(--color-ink-secondary)]">
                    {selectedItem.description}
                  </p>
                </CardHeader>

                <CardBody className="space-y-6">
                  {!canApproveCatalogueRecord(selectedItem) ? (
                    <Alert
                      tone="warning"
                      title="Mandatory Approval Blockers Active"
                    >
                      <ul className="list-disc space-y-1 pl-4 text-xs">
                        {getMissingApprovalRequirements(selectedItem).map(
                          (blocker) => (
                            <li key={blocker}>{blocker}</li>
                          ),
                        )}
                      </ul>
                    </Alert>
                  ) : (
                    <Alert
                      tone="info"
                      title="Record Compliance Checklist Satisfied"
                    >
                      All 7 record checks are verified. Public playback and
                      commerce remain locked platform-wide until written
                      launch clearance.
                    </Alert>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select
                      id="comp-rights"
                      label="Rights Documentation"
                      disabled={!canVerifyCompliance || savingCompliance}
                      value={selectedItem.rightsDocumentationStatus}
                      options={[
                        { value: "NOT_SUBMITTED", label: "NOT_SUBMITTED" },
                        { value: "PENDING_REVIEW", label: "PENDING_REVIEW" },
                        { value: "VERIFIED", label: "VERIFIED" },
                        { value: "EXPIRED", label: "EXPIRED" },
                        { value: "REJECTED", label: "REJECTED" },
                      ]}
                      onChange={(e) =>
                        void handleUpdateCompliance(selectedItem.id, {
                          rightsDocumentationStatus: e.target
                            .value as RightsDocStatus,
                        })
                      }
                    />
                    <Select
                      id="comp-age"
                      label="Performer Age Verification"
                      disabled={!canVerifyCompliance || savingCompliance}
                      value={selectedItem.performerAgeVerificationStatus}
                      options={[
                        { value: "NOT_VERIFIED", label: "NOT_VERIFIED" },
                        { value: "PENDING_REVIEW", label: "PENDING_REVIEW" },
                        { value: "VERIFIED", label: "VERIFIED" },
                        { value: "FAILED", label: "FAILED" },
                      ]}
                      onChange={(e) =>
                        void handleUpdateCompliance(selectedItem.id, {
                          performerAgeVerificationStatus: e.target
                            .value as AgeVerificationStatus,
                        })
                      }
                    />
                    <Select
                      id="comp-consent"
                      label="Consent Documentation"
                      disabled={!canVerifyCompliance || savingCompliance}
                      value={selectedItem.consentDocumentStatus}
                      options={[
                        { value: "NOT_SUBMITTED", label: "NOT_SUBMITTED" },
                        { value: "PENDING_REVIEW", label: "PENDING_REVIEW" },
                        { value: "VERIFIED", label: "VERIFIED" },
                        { value: "REVOKED", label: "REVOKED" },
                      ]}
                      onChange={(e) =>
                        void handleUpdateCompliance(selectedItem.id, {
                          consentDocumentStatus: e.target
                            .value as ConsentDocStatus,
                        })
                      }
                    />
                    <Select
                      id="comp-legal"
                      label="Legal Review Status"
                      disabled={!canVerifyCompliance || savingCompliance}
                      value={selectedItem.legalReviewStatus}
                      options={[
                        { value: "NOT_REVIEWED", label: "NOT_REVIEWED" },
                        { value: "IN_REVIEW", label: "IN_REVIEW" },
                        { value: "CLEARED", label: "CLEARED" },
                        { value: "FLAGGED", label: "FLAGGED" },
                      ]}
                      onChange={(e) =>
                        void handleUpdateCompliance(selectedItem.id, {
                          legalReviewStatus: e.target
                            .value as LegalReviewStatus,
                        })
                      }
                    />
                    <Select
                      id="comp-hosting"
                      label="Hosting Provider Approval"
                      disabled={!canVerifyCompliance || savingCompliance}
                      value={selectedItem.hostingProviderApprovalStatus}
                      options={[
                        { value: "NOT_REQUESTED", label: "NOT_REQUESTED" },
                        { value: "PENDING", label: "PENDING" },
                        { value: "APPROVED", label: "APPROVED" },
                        { value: "DENIED", label: "DENIED" },
                      ]}
                      onChange={(e) =>
                        void handleUpdateCompliance(selectedItem.id, {
                          hostingProviderApprovalStatus: e.target
                            .value as HostingApprovalStatus,
                        })
                      }
                    />
                    <div className="space-y-1.5">
                      <span className="text-sm font-semibold text-[var(--color-ink-primary)]">
                        Approved Territories
                      </span>
                      <div className="flex min-h-[48px] flex-wrap items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] px-3 py-2">
                        <span className="font-mono text-xs text-[var(--color-ink-primary)]">
                          {selectedItem.approvedTerritories.join(", ") || "NONE"}
                        </span>
                        {canVerifyCompliance ? (
                          <button
                            type="button"
                            onClick={() =>
                              void handleUpdateCompliance(selectedItem.id, {
                                approvedTerritories:
                                  selectedItem.approvedTerritories.includes("IN")
                                    ? []
                                    : ["IN"],
                              })
                            }
                            className="ml-auto cursor-pointer rounded-[var(--radius-sm)] border border-[var(--color-brand-primary)] px-2.5 py-1 text-xs font-semibold text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-white"
                          >
                            {selectedItem.approvedTerritories.includes("IN")
                              ? "Clear IN"
                              : "Set IN"}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {user.role !== "VIEWER" ? (
                    <form
                      onSubmit={handleTransition}
                      className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)] p-4"
                    >
                      <h3 className="font-serif text-lg font-semibold">
                        Workflow State Transition
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Select
                          id="transition-target"
                          label="Next Publication Status"
                          value={transitionTarget}
                          options={PUBLICATION_STATUSES.map((s) => ({
                            value: s,
                            label: s,
                          }))}
                          onChange={(e) =>
                            setTransitionTarget(
                              e.target.value as PublicationStatus,
                            )
                          }
                        />
                        <Input
                          id="transition-reason"
                          label="Mandatory Audit Reason (>= 8 chars)"
                          required
                          placeholder="e.g. Moving to legal classification review"
                          value={transitionReason}
                          onChange={(e) => setTransitionReason(e.target.value)}
                        />
                      </div>
                      <Button type="submit" disabled={transitioning}>
                        {transitioning
                          ? "Applying Transition…"
                          : `Transition to ${transitionTarget}`}
                      </Button>
                    </form>
                  ) : (
                    <Alert tone="info" title="Read-Only Viewer Role">
                      Your account role (<code>VIEWER</code>) cannot modify records or
                      execute status transitions.
                    </Alert>
                  )}
                </CardBody>
              </Card>
            ) : null}
          </div>
        </div>
      ) : null}

      {activeTab === "documents" ? (
        <div className="space-y-6">
          {!canVerifyCompliance ? (
            <Alert tone="warning" title="Restricted Document Access">
              Compliance evidence records are accessible only to{" "}
              <code>ADMIN</code> and <code>LEGAL_REVIEWER</code> roles and are
              stored strictly outside public folders.
            </Alert>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <h2 className="font-serif text-xl font-semibold">
                  Restricted Evidence Metadata ({restrictedDocs.length})
                </h2>
                {restrictedDocs.map((doc) => (
                  <Card key={doc.id} className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--color-brand-primary)]">
                        {doc.id} • {doc.contentId}
                      </span>
                      <Badge tone="brand">{doc.docType}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                      Ref: {doc.referenceCode} • Logged by {doc.verifiedBy}
                    </p>
                    <div className="mt-3">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void handleReadRestrictedDoc(doc.id)}
                      >
                        <FileLock2 aria-hidden="true" className="h-4 w-4" />
                        <span>Access Restricted Record (Audited)</span>
                      </Button>
                    </div>
                  </Card>
                ))}
                {docReadPreview ? (
                  <Alert tone="info" title={`Audited View: ${docReadPreview.id}`}>
                    <p className="text-xs">
                      <strong>Reference:</strong> {docReadPreview.referenceCode}
                    </p>
                    <p className="mt-1 text-xs">{docReadPreview.summary}</p>
                  </Alert>
                ) : null}
              </div>

              <div className="lg:col-span-6">
                <Card tone="blush">
                  <CardHeader>
                    <h2 className="font-serif text-xl font-semibold">
                      Register Restricted Reference
                    </h2>
                  </CardHeader>
                  <CardBody>
                    <form onSubmit={handleRegisterDocument} className="space-y-3">
                      <Select
                        id="doc-type"
                        label="Document Category"
                        value={docType}
                        options={[
                          { value: "RIGHTS_LICENSE", label: "RIGHTS_LICENSE" },
                          {
                            value: "AGE_VERIFICATION_REF",
                            label: "AGE_VERIFICATION_REF",
                          },
                          { value: "CONSENT_RECORD", label: "CONSENT_RECORD" },
                          { value: "LEGAL_MEMO", label: "LEGAL_MEMO" },
                          {
                            value: "PROVIDER_LETTER",
                            label: "PROVIDER_LETTER",
                          },
                        ]}
                        onChange={(e) =>
                          setDocType(e.target.value as RestrictedDocType)
                        }
                      />
                      <Input
                        id="doc-ref-code"
                        label="External Evidence / Filing Reference Code"
                        required
                        value={docCode}
                        onChange={(e) => setDocCode(e.target.value)}
                      />
                      <Textarea
                        id="doc-summary"
                        label="Verification Summary (Do not paste raw identity scans)"
                        rows={3}
                        required
                        value={docSummary}
                        onChange={(e) => setDocSummary(e.target.value)}
                      />
                      <Button type="submit" fullWidth>
                        Save Restricted Reference
                      </Button>
                    </form>
                  </CardBody>
                </Card>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {activeTab === "audit" ? (
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <History aria-hidden="true" className="h-5 w-5 text-[var(--color-brand-primary)]" />
            <span>Audit Trail</span>
          </h2>
          <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-blush)]">
                  <th className="px-4 py-3 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">Actor</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Target</th>
                  <th className="px-4 py-3 font-semibold">Transition</th>
                  <th className="px-4 py-3 font-semibold">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)]">
                {auditEvents.map((evt) => (
                  <tr key={evt.id}>
                    <td className="px-4 py-3 font-mono whitespace-nowrap text-[var(--color-ink-secondary)]">
                      {evt.timestamp.slice(0, 19).replace("T", " ")}
                    </td>
                    <td className="px-4 py-3">
                      {evt.actorId} ({evt.actorRole})
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--color-brand-primary)]">
                      {evt.action}
                    </td>
                    <td className="px-4 py-3 font-mono">{evt.targetId}</td>
                    <td className="px-4 py-3 font-mono">
                      {evt.previousState ?? "—"} → {evt.nextState ?? "—"}
                    </td>
                    <td className="px-4 py-3">{evt.reason}</td>
                  </tr>
                ))}
                {auditEvents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-6 text-center text-[var(--color-ink-secondary)]"
                    >
                      No audit events recorded yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {activeTab === "reports" ? (
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <AlertTriangle aria-hidden="true" className="h-5 w-5 text-[var(--color-brand-primary)]" />
            <span>Submitted Legal &amp; Removal Requests</span>
          </h2>
          {!canVerifyCompliance ? (
            <Alert tone="warning" title="Restricted Access">
              Only <code>ADMIN</code> and <code>LEGAL_REVIEWER</code> roles can
              inspect submitted removal requests.
            </Alert>
          ) : initialLegalReports.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-secondary)]">
              No legal or removal notices have been submitted.
            </p>
          ) : (
            <div className="space-y-3">
              {initialLegalReports.map((rep) => (
                <Card key={rep.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--color-brand-primary)]">
                      {rep.id} • Target: {rep.targetContentId}
                    </span>
                    <Badge tone="warning">{rep.reportType}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-[var(--color-ink-primary)]">
                    {rep.details}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                    Submitted by {rep.reporterName} ({rep.reporterEmail}) on{" "}
                    {rep.createdAt}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {activeTab === "integrations" ? (
        <div className="grid gap-5 md:grid-cols-2">
          {integrationPlaceholders.map((item) => (
            <Card key={item.id} tone="blush">
              <CardHeader>
                <Badge tone="warning" icon={<Lock className="h-3.5 w-3.5" />}>
                  {item.status}
                </Badge>
                <h2 className="pt-2 font-serif text-xl font-semibold">
                  {item.name}
                </h2>
              </CardHeader>
              <CardBody>
                <p className="text-sm text-[var(--color-ink-secondary)]">
                  {item.summary}
                </p>
                <ul className="list-disc space-y-1 pl-5 text-xs text-[var(--color-ink-primary)]">
                  {item.prerequisites.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
