import { NextResponse } from "next/server";
import { getDisabledCommerceResponsePayload } from "@/lib/commerce-lock";

export const dynamic = "force-dynamic";

export async function POST() {
  return NextResponse.json(getDisabledCommerceResponsePayload(), {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}
