import { NextResponse } from "next/server";

export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return process.env.NODE_ENV !== "production";

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;

  const protocol = request.headers.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return origin === `${protocol}://${host}`;
}

export function rejectCrossOrigin(request: Request) {
  if (isSameOriginRequest(request)) return null;
  return NextResponse.json({ message: "Cross-origin mutation blocked." }, { status: 403 });
}

export function authorizeSyncRequest(request: Request) {
  if (process.env.NODE_ENV === "development" && isSameOriginRequest(request)) {
    return null;
  }

  const secret = process.env.SYNC_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "Sync endpoint is not configured." }, { status: 503 });
  }

  const authorization = request.headers.get("authorization");
  if (authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ message: "Unauthorized sync request." }, { status: 401 });
  }

  return null;
}
