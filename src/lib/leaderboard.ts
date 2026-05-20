export type PredictionForLeaderboard = {
  userId: string;
  status: string;
  pointsAwarded: number;
  createdAt: Date;
  resolvedAt?: Date | null;
  user: { displayName: string };
};

export type LeaderboardRow = {
  userId: string;
  nickname: string;
  points: number;
  correct: number;
  wrong: number;
  void: number;
  pending: number;
  total: number;
  accuracy: number;
  currentStreak: number;
  lastPredictionDate: Date | null;
};

export type LeaderboardRange = "all" | "season" | "7d" | "30d";

export function getLeaderboardSince(range: LeaderboardRange, now = new Date()) {
  if (range === "all") return null;
  if (range === "season") return new Date(now.getFullYear(), now.getMonth(), 1);
  const days = range === "7d" ? 7 : 30;
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

export function buildLeaderboard(predictions: PredictionForLeaderboard[]): LeaderboardRow[] {
  const grouped = new Map<string, LeaderboardRow & { orderedStatuses: string[] }>();

  for (const prediction of predictions) {
    const row =
      grouped.get(prediction.userId) ??
      {
        userId: prediction.userId,
        nickname: prediction.user.displayName,
        points: 0,
        correct: 0,
        wrong: 0,
        void: 0,
        pending: 0,
        total: 0,
        accuracy: 0,
        currentStreak: 0,
        lastPredictionDate: null,
        orderedStatuses: []
      };

    row.points += prediction.pointsAwarded;
    row.total += 1;
    if (prediction.status === "correct") row.correct += 1;
    if (prediction.status === "wrong") row.wrong += 1;
    if (prediction.status === "void") row.void += 1;
    if (prediction.status === "pending") row.pending += 1;
    if (!row.lastPredictionDate || prediction.createdAt > row.lastPredictionDate) {
      row.lastPredictionDate = prediction.createdAt;
    }
    row.orderedStatuses.push(prediction.status);
    grouped.set(prediction.userId, row);
  }

  return Array.from(grouped.values())
    .map((row) => {
      const resolved = row.correct + row.wrong;
      let streak = 0;
      for (const status of row.orderedStatuses) {
        if (status === "correct") streak += 1;
        else if (status === "wrong") break;
      }
      return {
        ...row,
        accuracy: resolved > 0 ? Math.round((row.correct / resolved) * 100) : 0,
        currentStreak: streak
      };
    })
    .sort((a, b) => b.points - a.points || b.correct - a.correct || a.nickname.localeCompare(b.nickname));
}
