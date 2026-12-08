import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        userId: session.userId,
        email: session.email,
        displayName: session.displayName,
        role: session.role,
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
