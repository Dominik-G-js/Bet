import { NextRequest, NextResponse } from "next/server";
import { getMatchesForTab } from "@/lib/data";
import { getCurrentUser } from "@/lib/session";
import { matchTabSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const tab = matchTabSchema.catch("upcoming").parse(request.nextUrl.searchParams.get("tab") ?? "upcoming");
  const user = await getCurrentUser();
  const matches = await getMatchesForTab(tab, user.id);
  return NextResponse.json({ matches });
}
