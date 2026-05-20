import { execSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { resolveFinishedMatches } from "@/lib/scoring";

const TMP_DIR = path.resolve(".tmp-test");
const DB_FILE = path.join(TMP_DIR, "scoring.db");
const DB_URL = `file:${DB_FILE.replace(/\\/g, "/")}`;

let prisma: PrismaClient;

beforeAll(() => {
  mkdirSync(TMP_DIR, { recursive: true });
  rmSync(DB_FILE, { force: true });
  execSync("npx prisma db push --skip-generate --accept-data-loss", {
    env: { ...process.env, DATABASE_URL: DB_URL },
    stdio: "ignore"
  });
  prisma = new PrismaClient({ datasourceUrl: DB_URL, log: ["error"] });
}, 60_000);

afterAll(async () => {
  await prisma.$disconnect();
  rmSync(TMP_DIR, { recursive: true, force: true });
});

async function seedUser(id: string, displayName: string) {
  return prisma.user.create({
    data: { id, anonymousKey: id, displayName }
  });
}

async function seedFinishedMatch(opts: {
  id: string;
  pandaMatchId: number;
  winnerPandaTeamId: number;
  teamA: { pandaOpponentId: number; pandaTeamId: number; name: string };
  teamB: { pandaOpponentId: number; pandaTeamId: number; name: string };
}) {
  return prisma.match.create({
    data: {
      id: opts.id,
      pandaMatchId: opts.pandaMatchId,
      status: "finished",
      winnerPandaTeamId: opts.winnerPandaTeamId,
      rawJson: "{}",
      syncedAt: new Date(),
      opponents: {
        create: [
          { pandaOpponentId: opts.teamA.pandaOpponentId, pandaTeamId: opts.teamA.pandaTeamId, name: opts.teamA.name, side: 0 },
          { pandaOpponentId: opts.teamB.pandaOpponentId, pandaTeamId: opts.teamB.pandaTeamId, name: opts.teamB.name, side: 1 }
        ]
      }
    }
  });
}

async function seedPrediction(opts: {
  id: string;
  userId: string;
  matchId: string;
  selectedPandaTeamId: number;
  selectedPandaOpponentId: number;
  selectedTeamName: string;
  status?: string;
  pointsAwarded?: number;
  createdAt?: Date;
  resolvedAt?: Date | null;
}) {
  return prisma.prediction.create({
    data: {
      id: opts.id,
      userId: opts.userId,
      matchId: opts.matchId,
      selectedPandaTeamId: opts.selectedPandaTeamId,
      selectedPandaOpponentId: opts.selectedPandaOpponentId,
      selectedTeamName: opts.selectedTeamName,
      status: opts.status ?? "pending",
      pointsAwarded: opts.pointsAwarded ?? 0,
      createdAt: opts.createdAt ?? new Date(),
      resolvedAt: opts.resolvedAt ?? null
    }
  });
}

describe("resolveFinishedMatches (integration)", () => {
  it("awards bonuses correctly and stays idempotent across runs", async () => {
    const t0 = new Date("2026-01-01T00:00:00Z");
    const t1 = new Date("2026-01-02T00:00:00Z");
    const t2 = new Date("2026-01-03T00:00:00Z");
    const t3 = new Date("2026-01-04T00:00:00Z");
    const t4 = new Date("2026-01-05T00:00:00Z");

    // Users
    await seedUser("u-favorite", "Favorite");
    await seedUser("u-underdog", "Underdog");
    await seedUser("u-streaker", "Streaker");

    // Prior streak history for Streaker (3 correct → priorStreak = 3)
    const priorMatches = await Promise.all(
      [1, 2, 3].map((index) =>
        seedFinishedMatch({
          id: `m-prior-${index}`,
          pandaMatchId: 9000 + index,
          winnerPandaTeamId: 100,
          teamA: { pandaOpponentId: 200 + index, pandaTeamId: 100, name: "Team A" },
          teamB: { pandaOpponentId: 300 + index, pandaTeamId: 101, name: "Team B" }
        })
      )
    );
    // Hand-set resolved predictions to build a 3-correct streak.
    for (let i = 0; i < priorMatches.length; i += 1) {
      await seedPrediction({
        id: `p-prior-${i}`,
        userId: "u-streaker",
        matchId: priorMatches[i].id,
        selectedPandaTeamId: 100,
        selectedPandaOpponentId: 200 + (i + 1),
        selectedTeamName: "Team A",
        status: "correct",
        pointsAwarded: 3,
        createdAt: [t0, t1, t2][i],
        resolvedAt: [t0, t1, t2][i]
      });
      // Also resolve the matches we used to build history.
      await prisma.match.update({ where: { id: priorMatches[i].id }, data: { resolvedAt: [t0, t1, t2][i] } });
    }

    // Target match: 2 picks for team A (favorite), 1 pick for team B (underdog), winner = team B
    const target = await seedFinishedMatch({
      id: "m-target",
      pandaMatchId: 9100,
      winnerPandaTeamId: 501,
      teamA: { pandaOpponentId: 401, pandaTeamId: 500, name: "Favorites" },
      teamB: { pandaOpponentId: 402, pandaTeamId: 501, name: "Upset" }
    });

    await seedPrediction({
      id: "p-fav-a",
      userId: "u-favorite",
      matchId: target.id,
      selectedPandaTeamId: 500,
      selectedPandaOpponentId: 401,
      selectedTeamName: "Favorites",
      createdAt: t3
    });
    await seedPrediction({
      id: "p-fav-b",
      userId: "u-streaker",
      matchId: target.id,
      selectedPandaTeamId: 500,
      selectedPandaOpponentId: 401,
      selectedTeamName: "Favorites",
      createdAt: t3
    });
    // Underdog picker also has a prior 3-streak so should get both bonuses.
    for (let i = 0; i < 3; i += 1) {
      await seedPrediction({
        id: `p-underdog-prior-${i}`,
        userId: "u-underdog",
        matchId: priorMatches[i].id,
        selectedPandaTeamId: 100,
        selectedPandaOpponentId: 200 + (i + 1),
        selectedTeamName: "Team A",
        status: "correct",
        pointsAwarded: 3,
        createdAt: [t0, t1, t2][i],
        resolvedAt: [t0, t1, t2][i]
      });
    }
    await seedPrediction({
      id: "p-underdog-target",
      userId: "u-underdog",
      matchId: target.id,
      selectedPandaTeamId: 501,
      selectedPandaOpponentId: 402,
      selectedTeamName: "Upset",
      createdAt: t4
    });

    const summary = await resolveFinishedMatches(prisma);
    expect(summary.resolvedMatches).toBeGreaterThan(0);

    const favorite = await prisma.prediction.findUniqueOrThrow({ where: { id: "p-fav-a" } });
    const streakerPickedFav = await prisma.prediction.findUniqueOrThrow({ where: { id: "p-fav-b" } });
    const underdog = await prisma.prediction.findUniqueOrThrow({ where: { id: "p-underdog-target" } });

    // u-favorite picked the favorite (lost) → wrong, 0 points.
    expect(favorite.status).toBe("wrong");
    expect(favorite.pointsAwarded).toBe(0);

    // u-streaker also picked the favorite (lost) → wrong, no streak bonus consolation.
    expect(streakerPickedFav.status).toBe("wrong");
    expect(streakerPickedFav.pointsAwarded).toBe(0);

    // u-underdog picked the minority winning side AND had a 3-streak → 3 + 2 + 1 = 6.
    expect(underdog.status).toBe("correct");
    expect(underdog.pointsAwarded).toBe(6);

    // Idempotency: a second resolve run must not re-award.
    const second = await resolveFinishedMatches(prisma);
    expect(second.awardedPredictions).toBe(0);

    const underdogAfter = await prisma.prediction.findUniqueOrThrow({ where: { id: "p-underdog-target" } });
    expect(underdogAfter.pointsAwarded).toBe(6);
  }, 60_000);
});
