import { NextResponse } from "next/server";
import {
  authenticateAdminCredentials,
  createSignedSessionToken,
  SESSION_COOKIE_NAME,
  shouldUseSecureSessionCookie,
} from "@/lib/auth";
import { recordAuditEvent } from "@/lib/server/audit";
import { checkRateLimit, extractClientKey } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rate = checkRateLimit(
    extractClientKey(request, "auth-login"),
    10,
    15 * 60 * 1000,
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many login attempts. Please wait and try again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      },
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");

  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "Email and password are required." },
      { status: 400 },
    );
  }

  const authResult = authenticateAdminCredentials(email, password);
  if (!authResult.ok) {
    await recordAuditEvent({
      actorId: email.toLowerCase() || "anonymous",
      actorRole: "PUBLIC",
      action: "AUTH_LOGIN_FAILURE",
      targetType: "AUTH",
      targetId: email.toLowerCase() || "unknown",
      reason: authResult.status === 503 ? "Auth unconfigured" : "Invalid credentials",
    });

    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status, headers: { "Cache-Control": "no-store" } },
    );
  }

  const issued = createSignedSessionToken(authResult.account);
  if (!issued) {
    return NextResponse.json(
      { ok: false, error: "Session signing secret is not configured." },
      { status: 503 },
    );
  }

  await recordAuditEvent({
    actorId: issued.user.userId,
    actorRole: issued.user.role,
    action: "AUTH_LOGIN_SUCCESS",
    targetType: "AUTH",
    targetId: issued.user.sessionId,
    reason: "Authenticated session created",
  });

  const response = NextResponse.json(
    {
      ok: true,
      user: {
        userId: issued.user.userId,
        email: issued.user.email,
        displayName: issued.user.displayName,
        role: issued.user.role,
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );

  response.cookies.set(SESSION_COOKIE_NAME, issued.token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: shouldUseSecureSessionCookie(request),
    maxAge: 60 * 60 * 8,
  });

  return response;
}
