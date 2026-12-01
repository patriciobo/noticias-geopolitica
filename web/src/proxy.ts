import { NextResponse, type NextRequest } from "next/server";

// Real Server Action IDs are 42 hex chars (SERVER_REFERENCE_ID_LENGTH in next/dist/shared/lib/server-reference-info).
// Scanners probing for CVE-2025-55182 send junk like `Next-Action: x`: Next rejects them anyway, but logs an error
// for each one. Dropping them here keeps the logs clean. The matcher only runs this for requests that carry the
// header, so normal (cached) page loads never go through the proxy.
const SERVER_ACTION_ID = /^[0-9a-f]{42}$/i;

export function proxy(request: NextRequest) {
  const actionId = request.headers.get("next-action") ?? "";
  if (!SERVER_ACTION_ID.test(actionId)) return new NextResponse(null, { status: 400 });
  return NextResponse.next();
}

export const config = {
  matcher: [{ source: "/:path*", has: [{ type: "header", key: "next-action" }] }],
};
