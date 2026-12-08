import "server-only";
import {
  createHmac,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import { readStoreSnapshot, runStoreTransaction } from "@/lib/server/store";
import type { AdminRole, SessionUser } from "@/types/catalogue";

import { SESSION_COOKIE_NAME } from "@/lib/session-cookie";
export { SESSION_COOKIE_NAME };
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export interface StoredAdminAccount {
  id: string;
  email: string;
  displayName: string;
  role: AdminRole;
  passwordHash: string;
}

let ephemeralDevSecret: string | null = null;

function cleanEnv(val: string | undefined): string {
  return (val ?? "").replace(/^\uFEFF/, "").trim();
}

export function getSessionSecret(): string | null {
  const configured = cleanEnv(process.env.AUTH_SESSION_SECRET);
  if (configured.length >= 24) {
    return configured;
  }

  // Never allow fallback session signing keys in production builds.
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  if (!ephemeralDevSecret) {
    ephemeralDevSecret = randomBytes(32).toString("hex");
  }
  return ephemeralDevSecret;
}

/**
 * Hashes a plaintext password using scrypt and a 16-byte random salt.
 */
export function hashPasswordScrypt(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/**
 * Verifies a password against a `scrypt$<saltHex>$<hashHex>` record in constant time.
 */
export function verifyPasswordScrypt(
  password: string,
  storedHash: string,
): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, saltHex, hashHex] = parts;
  if (!saltHex || !/^[0-9a-f]{128}$/i.test(hashHex)) {
    return false;
  }
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, saltHex, 64);
  if (expected.length !== actual.length) {
    return false;
  }
  return timingSafeEqual(expected, actual);
}

const VALID_ROLES = new Set<AdminRole>([
  "ADMIN",
  "LEGAL_REVIEWER",
  "CATALOGUE_EDITOR",
  "VIEWER",
]);

/**
 * Loads configured administrator/reviewer accounts exclusively from server env.
 * Zero default passwords are shipped in source code.
 */
export function getConfiguredAdminAccounts(): StoredAdminAccount[] {
  const rawJson = cleanEnv(process.env.ADMIN_USERS_JSON);
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as Array<Partial<StoredAdminAccount>>;
      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (u): u is StoredAdminAccount =>
              typeof u.id === "string" &&
              typeof u.email === "string" &&
              typeof u.displayName === "string" &&
              typeof u.passwordHash === "string" &&
              typeof u.role === "string" &&
              VALID_ROLES.has(u.role as AdminRole),
          )
          .map((u) => ({
            ...u,
            email: u.email.trim().toLowerCase(),
          }));
      }
    } catch {
      return [];
    }
  }

  const singleEmail = cleanEnv(process.env.ADMIN_BOOTSTRAP_EMAIL).toLowerCase();
  const singleHash = cleanEnv(process.env.ADMIN_BOOTSTRAP_PASSWORD_HASH);
  if (singleEmail && singleHash) {
    return [
      {
        id: "admin-bootstrap",
        email: singleEmail,
        displayName: "Platform Administrator",
        role: "ADMIN",
        passwordHash: singleHash,
      },
    ];
  }

  return [];
}

export function authenticateAdminCredentials(
  email: string,
  password: string,
):
  | { ok: true; account: StoredAdminAccount }
  | { ok: false; status: 401 | 503; error: string } {
  const secret = getSessionSecret();
  const accounts = getConfiguredAdminAccounts();

  if (!secret || accounts.length === 0) {
    return {
      ok: false,
      status: 503,
      error:
        "Administration authentication is not configured in server environment variables (AUTH_SESSION_SECRET / ADMIN_USERS_JSON).",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const match = accounts.find((acc) => acc.email === normalizedEmail);
  if (!match || !verifyPasswordScrypt(password, match.passwordHash)) {
    return {
      ok: false,
      status: 401,
      error: "Invalid email address or password.",
    };
  }

  return { ok: true, account: match };
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(encodedPayload, "utf8")
    .digest("base64url");
}

export function createSignedSessionToken(
  account: Pick<StoredAdminAccount, "id" | "email" | "displayName" | "role">,
  nowMs = Date.now(),
): { token: string; user: SessionUser } | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  const user: SessionUser = {
    userId: account.id,
    email: account.email,
    displayName: account.displayName,
    role: account.role,
    sessionId: randomUUID(),
    issuedAt: new Date(nowMs).toISOString(),
    expiresAt: new Date(nowMs + SESSION_TTL_MS).toISOString(),
  };

  const encoded = Buffer.from(JSON.stringify(user), "utf8").toString(
    "base64url",
  );
  const sig = signPayload(encoded, secret);
  return { token: `${encoded}.${sig}`, user };
}

export function verifySignedSessionToken(
  token: string | undefined | null,
  options?: { skipRevocationCheck?: boolean; nowMs?: number },
): SessionUser | null {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded, secret);
  const a = Buffer.from(expectedSig, "utf8");
  const b = Buffer.from(providedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as SessionUser;

    if (
      !parsed ||
      typeof parsed.userId !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.sessionId !== "string" ||
      !VALID_ROLES.has(parsed.role)
    ) {
      return null;
    }

    const nowMs = options?.nowMs ?? Date.now();
    const expMs = Date.parse(parsed.expiresAt);
    if (!Number.isFinite(expMs) || expMs <= nowMs) {
      return null;
    }

    if (!options?.skipRevocationCheck) {
      const snapshot = readStoreSnapshot();
      if (snapshot.revokedSessions[parsed.sessionId]) {
        return null;
      }
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function revokeSession(sessionId: string, expiresAt: string): Promise<void> {
  await runStoreTransaction((state) => {
    const now = Date.now();
    for (const [sid, exp] of Object.entries(state.revokedSessions)) {
      if (Date.parse(exp) <= now) {
        delete state.revokedSessions[sid];
      }
    }
    state.revokedSessions[sessionId] = expiresAt;
  });
}

export async function getCurrentAdminSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySignedSessionToken(raw);
}

export function shouldUseSecureSessionCookie(request: Request): boolean {
  if (process.env.NODE_ENV !== "production") {
    return false;
  }
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim() === "https";
  }
  try {
    const url = new URL(request.url);
    return (
      url.protocol === "https:" &&
      url.hostname !== "localhost" &&
      url.hostname !== "127.0.0.1"
    );
  } catch {
    return true;
  }
}

export function hasRequiredRole(
  user: SessionUser,
  allowedRoles: readonly AdminRole[],
): boolean {
  return allowedRoles.includes(user.role);
}
