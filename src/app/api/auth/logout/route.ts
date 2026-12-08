import { NextResponse } from "next/server";
import {
  getCurrentAdminSession,
  revokeSession,
  SESSION_COOKIE_NAME,
  shouldUseSecureSessionCookie,
} from "@/lib/auth";
import { recordAuditEvent } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getCurrentAdminSession();
  if (session) {
    await revokeSession(session.sessionId, session.expiresAt);
    await recordAuditEvent({
      actorId: session.userId,
      actorRole: session.role,
      action: "AUTH_LOGOUT",
      targetType: "AUTH",
      targetId: session.sessionId,
      reason: "Administrator signed out",
    });
  }

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );

  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: shouldUseSecureSessionCookie(request),
    maxAge: 0,
  });

  return response;
}
