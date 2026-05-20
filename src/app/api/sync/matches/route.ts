import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { PandaScoreError } from "@/lib/pandascore/client";
import { syncMatches } from "@/lib/pandascore/sync";
import { authorizeSyncRequest } from "@/lib/security";
import { CACHE_TAGS } from "@/lib/cache-tags";

export async function POST(request: Request) {
  const unauthorized = authorizeSyncRequest(request);
  if (unauthorized) return unauthorized;

  try {
    const result = await syncMatches(prisma);
    revalidateTag(CACHE_TAGS.matches, "max");
    const warning = result.rateLimitRemaining !== null && result.rateLimitRemaining <= 10 ? " PandaScore rate limit is low." : "";
    return NextResponse.json({
      ...result,
      message: `Synced ${result.matches} matches from ${result.source}.${warning}`
    });
  } catch (error) {
    if (error instanceof PandaScoreError) {
      return NextResponse.json({ message: error.message, rateLimitRemaining: error.rateLimitRemaining }, { status: error.status });
    }
    return NextResponse.json({ message: "Match sync failed." }, { status: 500 });
  }
}
