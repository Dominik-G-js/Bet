import {
  BASE_CORRECT,
  STREAK_BONUS,
  STREAK_MIN,
  UNDERDOG_BONUS,
  VOID_PREDICTION_POINTS,
  WRONG_PREDICTION_POINTS
} from "@/lib/scoring-constants";

export type PredictionResolutionInput = {
  status: string;
  selectedPandaTeamId: number | null;
  pointsAwarded: number;
};

export type ResolutionContext = {
  // Share (0..1) of community picks on the selected team at resolve time.
  // < 0.5 means the user called against the crowd → underdog bonus.
  communityShare?: number;
  // User's consecutive correct predictions before this match.
  priorStreak?: number;
};

export function resolvePrediction(
  prediction: PredictionResolutionInput,
  match: { status: string; winnerPandaTeamId: number | null },
  context: ResolutionContext = {}
) {
  if (prediction.status !== "pending") {
    return null;
  }

  if (match.status === "canceled") {
    return { status: "void", pointsAwarded: VOID_PREDICTION_POINTS };
  }

  if (match.status === "finished" && match.winnerPandaTeamId) {
    const correct = prediction.selectedPandaTeamId === match.winnerPandaTeamId;
    if (!correct) {
      return { status: "wrong", pointsAwarded: WRONG_PREDICTION_POINTS };
    }

    let points = BASE_CORRECT;
    if (context.communityShare !== undefined && context.communityShare < 0.5) {
      points += UNDERDOG_BONUS;
    }
    if ((context.priorStreak ?? 0) >= STREAK_MIN) {
      points += STREAK_BONUS;
    }
    return { status: "correct", pointsAwarded: points };
  }

  return null;
}
