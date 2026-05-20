import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { buildLeaderboard, getLeaderboardSince, type LeaderboardRange } from "@/lib/leaderboard";
import { getRankTier } from "@/lib/gamification";
import { runningPercentageSeries } from "@/lib/utils";
import { CACHE_TAGS } from "@/lib/cache-tags";

export type MatchWithRelations = Awaited<ReturnType<typeof getMatchesForTab>>[number];

type MatchTab = "upcoming" | "live" | "results";

function matchTabWhere(tab: MatchTab) {
  const now = new Date();
  return tab === "upcoming"
    ? {
        OR: [
          { status: "postponed" },
          { status: "not_started", OR: [{ scheduledAt: null }, { scheduledAt: { gte: now } }] }
        ]
      }
    : tab === "live"
      ? { status: "running" }
      : { status: { in: ["finished", "canceled"] } };
}

export async function getMatchesForTab(tab: MatchTab, userId?: string) {
  return prisma.match.findMany({
    where: matchTabWhere(tab),
    orderBy: tab === "results" ? { scheduledAt: "desc" } : { scheduledAt: "asc" },
    include: {
      opponents: { orderBy: { side: "asc" } },
      predictions: userId ? { where: { userId }, take: 1 } : false
    },
    take: 80
  });
}

export async function getPagedMatchesForTab(tab: MatchTab, page: number, pageSize: number, userId?: string) {
  const where = matchTabWhere(tab);
  const [matches, total] = await Promise.all([
    prisma.match.findMany({
      where,
      orderBy: tab === "results" ? { scheduledAt: "desc" } : { scheduledAt: "asc" },
      include: {
        opponents: { orderBy: { side: "asc" } },
        predictions: userId ? { where: { userId }, take: 1 } : false
      },
      skip: (page - 1) * pageSize,
      take: pageSize
    }),
    prisma.match.count({ where })
  ]);
  return { matches, total };
}

export const getMatchCounts = unstable_cache(
  async function getMatchCounts() {
  const now = new Date();
  const [upcoming, live, results, locked] = await Promise.all([
    prisma.match.count({
      where: {
        OR: [
          { status: "postponed" },
          { status: "not_started", OR: [{ scheduledAt: null }, { scheduledAt: { gte: now } }] }
        ]
      }
    }),
    prisma.match.count({ where: { status: "running" } }),
    prisma.match.count({ where: { status: { in: ["finished", "canceled"] } } }),
    prisma.match.count({ where: { status: "not_started", scheduledAt: { lt: now } } })
  ]);

  return { upcoming, live, results, locked };
  },
  ["match-counts"],
  { tags: [CACHE_TAGS.matches], revalidate: 60 }
);

export async function getLockedUpcomingMatches(userId?: string) {
  return prisma.match.findMany({
    where: { status: "not_started", scheduledAt: { lt: new Date() } },
    orderBy: { scheduledAt: "desc" },
    include: {
      opponents: { orderBy: { side: "asc" } },
      predictions: userId ? { where: { userId }, take: 1 } : false
    },
    take: 8
  });
}

export async function getTodayPickMatches(userId?: string) {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  return prisma.match.findMany({
    where: {
      status: "not_started",
      scheduledAt: { gte: now, lte: end },
      opponents: { some: {} }
    },
    orderBy: { scheduledAt: "asc" },
    include: {
      opponents: { orderBy: { side: "asc" } },
      predictions: userId ? { where: { userId }, take: 1 } : false
    },
    take: 6
  });
}

export async function getMatchDetail(id: string, userId?: string) {
  return prisma.match.findUnique({
    where: { id },
    include: {
      opponents: { orderBy: { side: "asc" } },
      predictions: {
        include: { user: true },
        orderBy: { createdAt: "desc" }
      }
    }
  }).then((match) => {
    if (!match) return null;
    return {
      ...match,
      userPrediction: userId ? match.predictions.find((prediction) => prediction.userId === userId) ?? null : null
    };
  });
}

export async function getMatchDecisionContext(matchId: string) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { opponents: { orderBy: { side: "asc" } } }
  });
  if (!match) return null;

  const teamIds = match.opponents.map((opponent) => opponent.pandaTeamId).filter((id): id is number => id !== null);

  // Single query for finished matches involving either team; partitioned in JS
  // (replaces a per-opponent + head-to-head N+1).
  const recentPool = teamIds.length > 0
    ? await prisma.match.findMany({
        where: {
          id: { not: match.id },
          status: "finished",
          opponents: { some: { pandaTeamId: { in: teamIds } } }
        },
        include: { opponents: { select: { pandaTeamId: true } } },
        orderBy: { scheduledAt: "desc" },
        take: 60
      })
    : [];

  const teamForms = match.opponents.map((opponent) => {
    const teamId = opponent.pandaTeamId;
    if (!teamId) {
      return { opponentId: opponent.id, recentMatches: 0, wins: 0, winRate: 0, formSeries: [] as number[] };
    }
    const recent = recentPool
      .filter((candidate) => candidate.opponents.some((o) => o.pandaTeamId === teamId))
      .slice(0, 5);
    const wins = recent.filter((candidate) => candidate.winnerPandaTeamId === teamId).length;
    const formSeries = runningPercentageSeries(
      [...recent].reverse(),
      (candidate) => candidate.winnerPandaTeamId === teamId
    );
    return {
      opponentId: opponent.id,
      recentMatches: recent.length,
      wins,
      winRate: recent.length > 0 ? Math.round((wins / recent.length) * 100) : 0,
      formSeries
    };
  });

  const [teamA, teamB] = teamIds;
  const headToHead = teamIds.length === 2
    ? recentPool
        .filter(
          (candidate) =>
            candidate.opponents.some((o) => o.pandaTeamId === teamA) &&
            candidate.opponents.some((o) => o.pandaTeamId === teamB)
        )
        .slice(0, 5)
    : [];

  return {
    teamForms,
    headToHead: {
      total: headToHead.length,
      teamAWins: teamIds[0] ? headToHead.filter((candidate) => candidate.winnerPandaTeamId === teamIds[0]).length : 0,
      teamBWins: teamIds[1] ? headToHead.filter((candidate) => candidate.winnerPandaTeamId === teamIds[1]).length : 0
    }
  };
}

export const getUserStats = cache(async function getUserStats(userId: string) {
  const predictions = await prisma.prediction.findMany({
    where: { userId },
    include: { match: true },
    orderBy: { createdAt: "desc" }
  });
  const correct = predictions.filter((prediction) => prediction.status === "correct").length;
  const wrong = predictions.filter((prediction) => prediction.status === "wrong").length;
  const pending = predictions.filter((prediction) => prediction.status === "pending").length;
  const points = predictions.reduce((sum, prediction) => sum + prediction.pointsAwarded, 0);
  const resolved = correct + wrong;
  let currentStreak = 0;
  for (const prediction of predictions) {
    if (prediction.status === "pending" || prediction.status === "void") continue;
    if (prediction.status === "correct") currentStreak += 1;
    else break;
  }

  return {
    points,
    correct,
    wrong,
    pending,
    void: predictions.filter((prediction) => prediction.status === "void").length,
    total: predictions.length,
    accuracy: resolved > 0 ? Math.round((correct / resolved) * 100) : 0,
    currentStreak,
    rank: getRankTier(points),
    predictions
  };
});

export async function getUserRankContext(userId: string, range: LeaderboardRange = "all") {
  const rows = await getLeaderboard(range);
  const index = rows.findIndex((row) => row.userId === userId);
  if (index === -1) return { rank: null, pointsToNext: null };
  const previous = rows[index - 1] ?? null;
  return {
    rank: index + 1,
    pointsToNext: previous ? Math.max(previous.points - rows[index].points + 1, 0) : 0
  };
}

export async function getRecentResolvedRecap(userId: string) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const predictions = await prisma.prediction.findMany({
    where: {
      userId,
      resolvedAt: { gte: since },
      status: { in: ["correct", "wrong", "void"] }
    }
  });
  return {
    total: predictions.length,
    correct: predictions.filter((prediction) => prediction.status === "correct").length,
    points: predictions.reduce((sum, prediction) => sum + prediction.pointsAwarded, 0)
  };
}

export const getLeaderboard = unstable_cache(
  async function getLeaderboard(range: LeaderboardRange = "all") {
    const since = getLeaderboardSince(range);

    const predictions = await prisma.prediction.findMany({
      where: since ? { resolvedAt: { gte: since } } : {},
      include: { user: true },
      orderBy: { createdAt: "desc" }
    });

    return buildLeaderboard(predictions);
  },
  ["leaderboard"],
  { tags: [CACHE_TAGS.leaderboard], revalidate: 60 }
);

export const getLastSyncTime = unstable_cache(
  async function getLastSyncTime() {
    const latest = await prisma.match.findFirst({ orderBy: { syncedAt: "desc" }, select: { syncedAt: true } });
    return latest?.syncedAt ?? null;
  },
  ["last-sync-time"],
  { tags: [CACHE_TAGS.matches], revalidate: 60 }
);
