import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-constants";

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }

  const anonymousKey = crypto.randomUUID();
  request.cookies.set(SESSION_COOKIE, anonymousKey);
  const response = NextResponse.next({
    request: {
      headers: request.headers
    }
  });
  response.cookies.set(SESSION_COOKIE, anonymousKey, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
