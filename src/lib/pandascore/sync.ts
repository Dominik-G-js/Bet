import type { PrismaClient } from "@prisma/client";
import { demoMatches } from "@/lib/demo-data";
import { hasPandaScoreToken, fetchPastLolMatches, fetchRunningLolMatches, fetchUpcomingLolMatches } from "@/lib/pandascore/client";
import { normalizePandaMatch } from "@/lib/pandascore/normalize";
import type { NormalizedMatch } from "@/lib/pandascore/types";

export type SyncResult = {
  source: "demo" | "pandascore";
  matches: number;
  rateLimitRemaining: number | null;
};

export async function upsertNormalizedMatch(db: PrismaClient, normalized: NormalizedMatch) {
  return db.$transaction(async (tx) => {
    const now = new Date();
    const match = await tx.match.upsert({
      where: { pandaMatchId: normalized.pandaMatchId },
      update: {
        slug: normalized.slug,
        name: normalized.name,
        leagueName: normalized.leagueName,
        serieName: normalized.serieName,
        tournamentName: normalized.tournamentName,
        status: normalized.status,
        scheduledAt: normalized.scheduledAt,
        beginAt: normalized.beginAt,
        endAt: normalized.endAt,
        originalScheduledAt: normalized.originalScheduledAt,
        rescheduled: normalized.rescheduled,
        numberOfGames: normalized.numberOfGames,
        winnerPandaTeamId: normalized.winnerPandaTeamId,
        winnerName: normalized.winnerName,
        rawJson: normalized.rawJson,
        syncedAt: now
      },
      create: {
        pandaMatchId: normalized.pandaMatchId,
        slug: normalized.slug,
        name: normalized.name,
        leagueName: normalized.leagueName,
        serieName: normalized.serieName,
        tournamentName: normalized.tournamentName,
        status: normalized.status,
        scheduledAt: normalized.scheduledAt,
        beginAt: normalized.beginAt,
        endAt: normalized.endAt,
        originalScheduledAt: normalized.originalScheduledAt,
        rescheduled: normalized.rescheduled,
        numberOfGames: normalized.numberOfGames,
        winnerPandaTeamId: normalized.winnerPandaTeamId,
        winnerName: normalized.winnerName,
        rawJson: normalized.rawJson,
        syncedAt: now
      }
    });

    const seenOpponentIds = normalized.opponents.map((opponent) => opponent.pandaOpponentId);
    await tx.matchOpponent.deleteMany({
      where: {
        matchId: match.id,
        pandaOpponentId: { notIn: seenOpponentIds.length > 0 ? seenOpponentIds : [-1] }
      }
    });

    for (const opponent of normalized.opponents) {
      await tx.matchOpponent.upsert({
        where: { matchId_pandaOpponentId: { matchId: match.id, pandaOpponentId: opponent.pandaOpponentId } },
        update: {
          pandaTeamId: opponent.pandaTeamId,
          name: opponent.name,
          acronym: opponent.acronym,
          imageUrl: opponent.imageUrl,
          side: opponent.side,
          rawJson: opponent.rawJson
        },
        create: {
          matchId: match.id,
          pandaOpponentId: opponent.pandaOpponentId,
          pandaTeamId: opponent.pandaTeamId,
          name: opponent.name,
          acronym: opponent.acronym,
          imageUrl: opponent.imageUrl,
          side: opponent.side,
          rawJson: opponent.rawJson
        }
      });
      if (opponent.pandaTeamId) {
        await tx.team.upsert({
          where: { pandaTeamId: opponent.pandaTeamId },
          update: { name: opponent.name, acronym: opponent.acronym, imageUrl: opponent.imageUrl },
          create: { pandaTeamId: opponent.pandaTeamId, name: opponent.name, acronym: opponent.acronym, imageUrl: opponent.imageUrl }
        });
      }
    }

    return match;
  });
}

export async function syncMatches(db: PrismaClient): Promise<SyncResult> {
  if (!hasPandaScoreToken()) {
    for (const match of demoMatches) {
      await upsertNormalizedMatch(db, match);
    }
    return { source: "demo", matches: demoMatches.length, rateLimitRemaining: null };
  }

  await db.match.deleteMany({
    where: {
      pandaMatchId: { in: demoMatches.map((match) => match.pandaMatchId) },
      rawJson: "{}"
    }
  });

  const [upcoming, running, past] = await Promise.all([
    fetchUpcomingLolMatches(),
    fetchRunningLolMatches(),
    fetchPastLolMatches()
  ]);
  const normalized = [...upcoming.data, ...running.data, ...past.data.slice(0, 50)].map(normalizePandaMatch);
  for (const match of normalized) {
    await upsertNormalizedMatch(db, match);
  }
  const remaining = [upcoming.meta.rateLimitRemaining, running.meta.rateLimitRemaining, past.meta.rateLimitRemaining]
    .filter((value): value is number => value !== null)
    .sort((a, b) => a - b)[0] ?? null;

  return { source: "pandascore", matches: normalized.length, rateLimitRemaining: remaining };
}
