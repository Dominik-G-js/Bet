import { prisma } from "@/lib/db";
import { canPredict, getPredictionLockReason, getPredictionLockTime } from "@/lib/prediction-lock";

export async function savePrediction(userId: string, matchId: string, selectedPandaOpponentId: number) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { opponents: { orderBy: { side: "asc" } } }
  });

  if (!match) {
    return { ok: false as const, status: 404, message: "Match not found." };
  }

  const reason = getPredictionLockReason(match);
  if (!canPredict(match)) {
    return { ok: false as const, status: 409, message: reason ?? "Prediction is locked." };
  }

  const opponent = match.opponents.find((candidate) => candidate.pandaOpponentId === selectedPandaOpponentId);
  if (!opponent) {
    return { ok: false as const, status: 400, message: "Selected team is not part of this match." };
  }

  const lockTime = getPredictionLockTime(match);
  const prediction = await prisma.prediction.upsert({
    where: { userId_matchId: { userId, matchId } },
    update: {
      selectedPandaOpponentId: opponent.pandaOpponentId,
      selectedPandaTeamId: opponent.pandaTeamId,
      selectedTeamName: opponent.name,
      lockedAt: lockTime,
      status: "pending",
      pointsAwarded: 0,
      resolvedAt: null
    },
    create: {
      userId,
      matchId,
      selectedPandaOpponentId: opponent.pandaOpponentId,
      selectedPandaTeamId: opponent.pandaTeamId,
      selectedTeamName: opponent.name,
      lockedAt: lockTime
    }
  });

  return { ok: true as const, prediction };
}
