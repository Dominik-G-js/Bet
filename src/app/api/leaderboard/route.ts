import { NextRequest, NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/data";
import { leaderboardRangeSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const range = leaderboardRangeSchema.catch("all").parse(request.nextUrl.searchParams.get("range") ?? "all");
  return NextResponse.json({ leaderboard: await getLeaderboard(range) });
}
