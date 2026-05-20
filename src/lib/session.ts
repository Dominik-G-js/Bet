import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE } from "@/lib/session-constants";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  let anonymousKey = cookieStore.get(SESSION_COOKIE)?.value;

  if (!anonymousKey) {
    anonymousKey = randomUUID();
    try {
      cookieStore.set(SESSION_COOKIE, anonymousKey, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 365
      });
    } catch {
      // Middleware sets this for normal page requests. Route handlers can still set it here.
    }
  }

  return prisma.user.upsert({
    where: { anonymousKey },
    update: {},
    create: {
      anonymousKey,
      displayName: `Rift Rookie ${anonymousKey.slice(0, 4)}`
    }
  });
}
