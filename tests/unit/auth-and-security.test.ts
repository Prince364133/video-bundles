import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: () => undefined })),
}));

import {
  authenticateAdminCredentials,
  createSignedSessionToken,
  getSessionSecret,
  hashPasswordScrypt,
  revokeSession,
  verifyPasswordScrypt,
  verifySignedSessionToken,
} from "@/lib/auth";
import { listAuditEvents, recordAuditEvent } from "@/lib/server/audit";
import { checkRateLimit, resetRateLimitsForTests } from "@/lib/server/rate-limit";
import { resetStoreForTests } from "@/lib/server/store";

describe("Authentication, scrypt hashing, session revocation, audit log & rate limiting", () => {
  let tempDir = "";

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cr-auth-test-"));
    vi.stubEnv("PRIVATE_DATA_DIR", tempDir);
    vi.stubEnv("AUTH_SESSION_SECRET", "test-session-secret-minimum-24-chars");
    resetStoreForTests();
    resetRateLimitsForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("hashes and verifies passwords via scrypt in constant time", () => {
    const hash = hashPasswordScrypt("Correct-Horse-Battery-Staple!");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(verifyPasswordScrypt("Correct-Horse-Battery-Staple!", hash)).toBe(true);
    expect(verifyPasswordScrypt("Wrong-Password", hash)).toBe(false);
    expect(verifyPasswordScrypt("any", "invalid-format")).toBe(false);
  });

  it("authenticates configured accounts, rejects tampering, and invalidates revoked sessions", async () => {
    const adminHash = hashPasswordScrypt("ReviewerPass#2026");
    vi.stubEnv(
      "ADMIN_USERS_JSON",
      JSON.stringify([
        {
          id: "adm-1",
          email: "admin@example.org",
          displayName: "Lead Admin",
          role: "ADMIN",
          passwordHash: adminHash,
        },
      ]),
    );

    const badPass = authenticateAdminCredentials("admin@example.org", "nope");
    expect(badPass.ok).toBe(false);
    if (!badPass.ok) expect(badPass.status).toBe(401);

    const goodAuth = authenticateAdminCredentials(
      "ADMIN@example.org",
      "ReviewerPass#2026",
    );
    expect(goodAuth.ok).toBe(true);
    if (!goodAuth.ok) return;

    const issued = createSignedSessionToken(goodAuth.account);
    expect(issued).not.toBeNull();
    if (!issued) return;

    const verified = verifySignedSessionToken(issued.token);
    expect(verified?.userId).toBe("adm-1");
    expect(verified?.role).toBe("ADMIN");

    // Tampered token fails signature check
    const tampered = `${issued.token.slice(0, -2)}xx`;
    expect(verifySignedSessionToken(tampered)).toBeNull();

    // Expired token fails check
    expect(
      verifySignedSessionToken(issued.token, {
        nowMs: Date.now() + 1000 * 60 * 60 * 10,
      }),
    ).toBeNull();

    // Revoked session is rejected
    await revokeSession(issued.user.sessionId, issued.user.expiresAt);
    expect(verifySignedSessionToken(issued.token)).toBeNull();
  });

  it("fails closed in production when AUTH_SESSION_SECRET is missing", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SESSION_SECRET", "");
    expect(getSessionSecret()).toBeNull();

    const res = authenticateAdminCredentials("admin@example.org", "test");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(503);
  });

  it("enforces sliding-window rate limits and scrubs sensitive keys from audit logs", async () => {
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit("test:127.0.0.1", 3, 60_000, 1000).allowed).toBe(true);
    }
    const blocked = checkRateLimit("test:127.0.0.1", 3, 60_000, 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    await recordAuditEvent({
      actorId: "adm-1",
      actorRole: "ADMIN",
      action: "AUTH_LOGIN_SUCCESS",
      targetType: "AUTH",
      targetId: "sess-1",
      reason: "Session verified",
      metadata: {
        password: "should-never-appear-in-logs",
        token: "secret-token",
        source: "unit-test",
      },
    });

    const events = listAuditEvents();
    expect(events).toHaveLength(1);
    expect(events[0]?.metadata?.password).toBe("[REDACTED]");
    expect(events[0]?.metadata?.token).toBe("[REDACTED]");
    expect(events[0]?.metadata?.source).toBe("unit-test");
  });
});
