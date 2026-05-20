import type { Prisma, PrismaClient } from "@prisma/client";
import { resolvePrediction } from "@/lib/resolve-core";
import { VOID_PREDICTION_POINTS } from "@/lib/scoring-constants";
export { CORRECT_PREDICTION_POINTS, WRONG_PREDICTION_POINTS, VOID_PREDICTION_POINTS } from "@/lib/scoring-constants";

export type ResolutionSummary = {
  resolvedMatches: number;
  voidedMatches: number;
  awardedPredictions: number;
};

function trailingCorrectStreak(history: { status: string }[]) {
  let streak = 0;
  for (let i = history.length - 1; i >= 0; i -= 1) {
    if (history[i].status === "correct") streak += 1;
    else break;
  }
  return streak;
}

export async function resolveFinishedMatches(db: PrismaClient): Promise<ResolutionSummary> {
  const matches = await db.match.findMany({
    where: {
      OR: [
        { status: "finished", resolvedAt: null },
        { status: "canceled", resolvedAt: null }
      ]
    },
    include: { predictions: true }
  });

  const summary: ResolutionSummary = {
    resolvedMatches: 0,
    voidedMatches: 0,
    awardedPredictions: 0
  };

  for (const match of matches) {
    await db.$transaction(async (tx: Prisma.TransactionClient) => {
      if (match.status === "canceled") {
        const result = await tx.prediction.updateMany({
          where: { matchId: match.id, status: "pending" },
          data: {
            status: "void",
            pointsAwarded: VOID_PREDICTION_POINTS,
            resolvedAt: new Date()
          }
        });
        await tx.match.update({
          where: { id: match.id },
          data: { resolvedAt: new Date() }
        });
        summary.voidedMatches += 1;
        summary.awardedPredictions += result.count;
        return;
      }

      if (!match.winnerPandaTeamId) {
        return;
      }

      const totalPicks = match.predictions.length;
      const picksForTeam = new Map<number, number>();
      for (const prediction of match.predictions) {
        if (prediction.selectedPandaTeamId === null) continue;
        picksForTeam.set(
          prediction.selectedPandaTeamId,
          (picksForTeam.get(prediction.selectedPandaTeamId) ?? 0) + 1
        );
      }

      const pending = match.predictions.filter((prediction) => prediction.status === "pending");

      for (const prediction of pending) {
        const priorHistory = await tx.prediction.findMany({
          where: {
            userId: prediction.userId,
            matchId: { not: match.id },
            status: { in: ["correct", "wrong"] }
          },
          orderBy: { createdAt: "asc" },
          select: { status: true }
        });

        const communityShare =
          totalPicks > 0 && prediction.selectedPandaTeamId !== null
            ? (picksForTeam.get(prediction.selectedPandaTeamId) ?? 0) / totalPicks
            : undefined;

        const resolved = resolvePrediction(prediction, match, {
          communityShare,
          priorStreak: trailingCorrectStreak(priorHistory)
        });
        if (!resolved) continue;
        await tx.prediction.update({
          where: { id: prediction.id },
          data: {
            status: resolved.status,
            pointsAwarded: resolved.pointsAwarded,
            resolvedAt: new Date()
          }
        });
        summary.awardedPredictions += 1;
      }

      await tx.match.update({
        where: { id: match.id },
        data: { resolvedAt: new Date() }
      });
      summary.resolvedMatches += 1;
    });
  }

  return summary;
}
