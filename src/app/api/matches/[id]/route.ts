import { NextResponse } from "next/server";
import { getMatchDetail } from "@/lib/data";
import { getCurrentUser } from "@/lib/session";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const match = await getMatchDetail(id, user.id);
  if (!match) {
    return NextResponse.json({ message: "Match not found." }, { status: 404 });
  }
  const totalPicks = match.predictions.length;
  const pickDistribution = match.opponents.map((opponent) => ({
    pandaOpponentId: opponent.pandaOpponentId,
    name: opponent.name,
    count: match.predictions.filter((prediction) => prediction.selectedPandaOpponentId === opponent.pandaOpponentId).length
  }));
  return NextResponse.json({
    match: {
      id: match.id,
      pandaMatchId: match.pandaMatchId,
      slug: match.slug,
      name: match.name,
      leagueName: match.leagueName,
      serieName: match.serieName,
      tournamentName: match.tournamentName,
      status: match.status,
      scheduledAt: match.scheduledAt,
      beginAt: match.beginAt,
      endAt: match.endAt,
      originalScheduledAt: match.originalScheduledAt,
      rescheduled: match.rescheduled,
      numberOfGames: match.numberOfGames,
      winnerPandaTeamId: match.winnerPandaTeamId,
      winnerName: match.winnerName,
      syncedAt: match.syncedAt,
      resolvedAt: match.resolvedAt,
      opponents: match.opponents,
      userPrediction: match.userPrediction,
      community: {
        totalPicks,
        distribution: pickDistribution
      }
    }
  });
}
