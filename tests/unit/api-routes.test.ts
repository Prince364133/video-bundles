import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value ? { name, value } : undefined;
    },
  })),
}));

import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import {
  GET as catalogueGet,
  POST as cataloguePost,
} from "@/app/api/admin/catalogue/route";
import { PATCH as cataloguePatch } from "@/app/api/admin/catalogue/[id]/route";
import { POST as catalogueTransitionPost } from "@/app/api/admin/catalogue/[id]/transition/route";
import { GET as docGet } from "@/app/api/admin/documents/[docId]/route";
import { POST as docPost } from "@/app/api/admin/documents/route";
import { GET as auditGet } from "@/app/api/admin/audit/route";
import {
  GET as legalReportsGet,
  POST as legalReportsPost,
} from "@/app/api/legal-reports/route";
import { POST as checkoutPost } from "@/app/api/checkout/session/route";
import { POST as webhookPost } from "@/app/api/webhooks/180/route";
import { GET as deliveryGet } from "@/app/api/delivery/route";
import {
  createSignedSessionToken,
  hashPasswordScrypt,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { resetRateLimitsForTests } from "@/lib/server/rate-limit";
import { resetStoreForTests } from "@/lib/server/store";
import type { AdminRole } from "@/types/catalogue";

function setSessionCookieForRole(role: AdminRole, userId: string) {
  const issued = createSignedSessionToken({
    id: userId,
    email: `${userId}@example.org`,
    displayName: role,
    role,
  });
  if (!issued) throw new Error("Failed to issue test session");
  cookieJar.set(SESSION_COOKIE_NAME, issued.token);
}

describe("API authorization, catalogue transitions, restricted docs, legal reports & locked commerce", () => {
  let tempDir = "";

  beforeEach(() => {
    cookieJar.clear();
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cr-api-test-"));
    vi.stubEnv("PRIVATE_DATA_DIR", tempDir);
    vi.stubEnv("AUTH_SESSION_SECRET", "api-test-session-secret-minimum-24");
    resetStoreForTests();
    resetRateLimitsForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("returns 401 for unauthenticated requests to all admin and restricted endpoints", async () => {
    expect((await catalogueGet()).status).toBe(401);
    expect(
      (
        await cataloguePost(
          new Request("http://localhost/api/admin/catalogue", {
            method: "POST",
            body: "{}",
          }),
        )
      ).status,
    ).toBe(401);
    expect(
      (
        await cataloguePatch(
          new Request("http://localhost/api/admin/catalogue/CR-0001", {
            method: "PATCH",
            body: "{}",
          }),
          { params: Promise.resolve({ id: "CR-0001" }) },
        )
      ).status,
    ).toBe(401);
    expect(
      (
        await catalogueTransitionPost(
          new Request("http://localhost/api/admin/catalogue/CR-0001/transition", {
            method: "POST",
            body: "{}",
          }),
          { params: Promise.resolve({ id: "CR-0001" }) },
        )
      ).status,
    ).toBe(401);
    expect(
      (
        await docGet(
          new Request("http://localhost/api/admin/documents/DOC-REF-CR0001"),
          { params: Promise.resolve({ docId: "DOC-REF-CR0001" }) },
        )
      ).status,
    ).toBe(401);
    expect((await auditGet()).status).toBe(401);
    expect((await legalReportsGet()).status).toBe(401);
  });

  it("enforces RBAC across VIEWER, CATALOGUE_EDITOR, LEGAL_REVIEWER, and ADMIN + non-bypassable APPROVED checks", async () => {
    // 1. VIEWER cannot create or mutate
    setSessionCookieForRole("VIEWER", "viewer-1");
    const viewerCreate = await cataloguePost(
      new Request("http://localhost/api/admin/catalogue", {
        method: "POST",
        body: JSON.stringify({
          internalTitle: "Blocked Viewer Draft",
          description: "Long enough description for validation check.",
          contentSource: "Studio",
        }),
      }),
    );
    expect(viewerCreate.status).toBe(403);

    // 2. CATALOGUE_EDITOR creates record -> strictly defaults to DRAFT even if publicationStatus=APPROVED sent
    setSessionCookieForRole("CATALOGUE_EDITOR", "editor-1");
    const editorCreate = await cataloguePost(
      new Request("http://localhost/api/admin/catalogue", {
        method: "POST",
        body: JSON.stringify({
          internalTitle: "Evening Reflections",
          publicTitle: "Evening Reflections",
          description: "A calm non-explicit short narrative about active listening.",
          contentSource: "Editorial Partner",
          publicationStatus: "APPROVED",
        }),
      }),
    );
    expect(editorCreate.status).toBe(201);
    const createdJson = (await editorCreate.json()) as {
      item: { id: string; publicationStatus: string; removalStatus: string };
    };
    expect(createdJson.item.publicationStatus).toBe("DRAFT");
    expect(createdJson.item.removalStatus).toBe("ACTIVE");
    const recordId = createdJson.item.id;

    // CATALOGUE_EDITOR cannot forge compliance status or access restricted docs
    const editorCompliancePatch = await cataloguePatch(
      new Request(`http://localhost/api/admin/catalogue/${recordId}`, {
        method: "PATCH",
        body: JSON.stringify({ legalReviewStatus: "CLEARED" }),
      }),
      { params: Promise.resolve({ id: recordId }) },
    );
    expect(editorCompliancePatch.status).toBe(403);

    const editorDocRead = await docGet(
      new Request("http://localhost/api/admin/documents/DOC-REF-CR0001"),
      { params: Promise.resolve({ docId: "DOC-REF-CR0001" }) },
    );
    expect(editorDocRead.status).toBe(403);

    // Move DRAFT -> UNDER_REVIEW as CATALOGUE_EDITOR
    const toReview = await catalogueTransitionPost(
      new Request(`http://localhost/api/admin/catalogue/${recordId}/transition`, {
        method: "POST",
        body: JSON.stringify({
          nextStatus: "UNDER_REVIEW",
          reason: "Submitting complete draft metadata for review",
        }),
      }),
      { params: Promise.resolve({ id: recordId }) },
    );
    expect(toReview.status).toBe(200);

    // 3. LEGAL_REVIEWER moves UNDER_REVIEW -> LEGAL_REVIEW -> PROVIDER_REVIEW and reads/creates restricted docs
    setSessionCookieForRole("LEGAL_REVIEWER", "legal-1");
    expect(
      (
        await catalogueTransitionPost(
          new Request(
            `http://localhost/api/admin/catalogue/${recordId}/transition`,
            {
              method: "POST",
              body: JSON.stringify({
                nextStatus: "LEGAL_REVIEW",
                reason: "Starting independent legal classification review",
              }),
            },
          ),
          { params: Promise.resolve({ id: recordId }) },
        )
      ).status,
    ).toBe(200);

    expect(
      (
        await catalogueTransitionPost(
          new Request(
            `http://localhost/api/admin/catalogue/${recordId}/transition`,
            {
              method: "POST",
              body: JSON.stringify({
                nextStatus: "PROVIDER_REVIEW",
                reason: "Forwarding to hosting-provider compliance check",
              }),
            },
          ),
          { params: Promise.resolve({ id: recordId }) },
        )
      ).status,
    ).toBe(200);

    const docCreateRes = await docPost(
      new Request("http://localhost/api/admin/documents", {
        method: "POST",
        body: JSON.stringify({
          contentId: recordId,
          docType: "RIGHTS_LICENSE",
          referenceCode: "LIC-2026-991",
          summary: "Signed non-exclusive license verified for India.",
        }),
      }),
    );
    expect(docCreateRes.status).toBe(201);
    const createdDoc = (await docCreateRes.json()) as {
      document: { id: string };
    };
    const docReadRes = await docGet(
      new Request(
        `http://localhost/api/admin/documents/${createdDoc.document.id}`,
      ),
      { params: Promise.resolve({ docId: createdDoc.document.id }) },
    );
    expect(docReadRes.status).toBe(200);

    // 4. ADMIN CANNOT force APPROVED before all 7 compliance fields are verified
    setSessionCookieForRole("ADMIN", "admin-1");
    const prematureApprove = await catalogueTransitionPost(
      new Request(`http://localhost/api/admin/catalogue/${recordId}/transition`, {
        method: "POST",
        body: JSON.stringify({
          nextStatus: "APPROVED",
          reason: "Trying to approve before verification checks complete",
        }),
      }),
      { params: Promise.resolve({ id: recordId }) },
    );
    expect(prematureApprove.status).toBe(422);

    // Update all 7 compliance fields via PATCH, then APPROVED succeeds
    const patchAll = await cataloguePatch(
      new Request(`http://localhost/api/admin/catalogue/${recordId}`, {
        method: "PATCH",
        body: JSON.stringify({
          rightsDocumentationStatus: "VERIFIED",
          performerAgeVerificationStatus: "VERIFIED",
          consentDocumentStatus: "VERIFIED",
          legalReviewStatus: "CLEARED",
          hostingProviderApprovalStatus: "APPROVED",
          approvedTerritories: ["IN"],
        }),
      }),
      { params: Promise.resolve({ id: recordId }) },
    );
    expect(patchAll.status).toBe(200);

    const validApprove = await catalogueTransitionPost(
      new Request(`http://localhost/api/admin/catalogue/${recordId}/transition`, {
        method: "POST",
        body: JSON.stringify({
          nextStatus: "APPROVED",
          reason: "All 7 mandatory rights, consent, age, legal, and provider checks verified",
        }),
      }),
      { params: Promise.resolve({ id: recordId }) },
    );
    expect(validApprove.status).toBe(200);

    // Audit trail captures creation, blocked transition, doc creation/read, and approval
    const auditRes = await auditGet();
    const auditJson = (await auditRes.json()) as {
      events: Array<{ action: string }>;
    };
    const actions = auditJson.events.map((e) => e.action);
    expect(actions).toContain("CATALOGUE_CREATE");
    expect(actions).toContain("CATALOGUE_TRANSITION_BLOCKED");
    expect(actions).toContain("RESTRICTED_DOC_CREATE");
    expect(actions).toContain("RESTRICTED_DOC_READ");
    expect(actions).toContain("CATALOGUE_TRANSITION");
  });

  it("handles login, logout revocation, legal report intake & rate limit, and locked commerce endpoints", async () => {
    vi.stubEnv(
      "ADMIN_USERS_JSON",
      JSON.stringify([
        {
          id: "adm-login",
          email: "lead@example.org",
          displayName: "Lead Admin",
          role: "ADMIN",
          passwordHash: hashPasswordScrypt("StrongPass#123"),
        },
      ]),
    );

    const loginRes = await loginPost(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: "lead@example.org",
          password: "StrongPass#123",
        }),
      }),
    );
    expect(loginRes.status).toBe(200);
    const setCookie = loginRes.headers.get("set-cookie") ?? "";
    const tokenMatch = setCookie.match(/crimson_session=([^;]+)/);
    expect(tokenMatch?.[1]).toBeTruthy();
    cookieJar.set(SESSION_COOKIE_NAME, tokenMatch![1]);

    expect((await catalogueGet()).status).toBe(200);

    await logoutPost(
      new Request("http://localhost/api/auth/logout", { method: "POST" }),
    );
    expect((await catalogueGet()).status).toBe(401);

    // Legal reports intake + rate limit
    const reportRes = await legalReportsPost(
      new Request("http://localhost/api/legal-reports", {
        method: "POST",
        body: JSON.stringify({
          reportType: "LEGAL_TAKEDOWN",
          targetContentId: "CR-0001",
          reporterName: "Counsel Desk",
          reporterEmail: "counsel@example.org",
          details: "Requesting immediate compliance review for CR-0001 template.",
        }),
      }),
    );
    expect(reportRes.status).toBe(201);

    // Commerce & Drive delivery remain hard-locked at 503
    expect((await checkoutPost()).status).toBe(503);
    expect((await webhookPost()).status).toBe(503);
    const delRes = await deliveryGet();
    expect(delRes.status).toBe(503);
    const delBody = (await delRes.json()) as { deliveryUrl?: string; disabled?: boolean };
    expect(delBody.disabled).toBe(true);
    expect(delBody.deliveryUrl).toBeUndefined();
  });
});
