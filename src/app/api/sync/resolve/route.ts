import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { resolveFinishedMatches } from "@/lib/scoring";
import { authorizeSyncRequest } from "@/lib/security";
import { CACHE_TAGS } from "@/lib/cache-tags";

export async function POST(request: Request) {
  const unauthorized = authorizeSyncRequest(request);
  if (unauthorized) return unauthorized;

  const result = await resolveFinishedMatches(prisma);
  revalidateTag(CACHE_TAGS.leaderboard, "max");
  revalidateTag(CACHE_TAGS.matches, "max");
  return NextResponse.json({
    ...result,
    message: `Resolved ${result.resolvedMatches} finished matches and voided ${result.voidedMatches} canceled matches.`
  });
}
