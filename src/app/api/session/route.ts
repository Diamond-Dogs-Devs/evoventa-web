import { NextRequest, NextResponse } from "next/server";
import { expireSessionCookies } from "@/shared/auth/session-cookies";
import { verifySession } from "@/shared/auth/session";

const headers = { "Cache-Control": "no-store" };

// A reload can flag an expired session in the layout. Recheck here before
// changing cookies because Server Components cannot write them.
export async function GET(request: NextRequest) {
  const session = await verifySession(request.cookies);
  const response = NextResponse.redirect(new URL("/", request.url), { headers });
  if (session === "expired") expireSessionCookies(response);

  return response;
}

export async function POST(request: NextRequest) {
  const session = await verifySession(request.cookies);

  if (session === "expired" || session === "anonymous") {
    const response = new NextResponse(null, { status: 401, headers });
    if (session === "expired") expireSessionCookies(response);
    return response;
  }

  return new NextResponse(null, {
    status: session === "unavailable" ? 503 : 204,
    headers,
  });
}
