import { describe, expect, it, vi } from "vitest";
import { upsertNormalizedMatch } from "@/lib/pandascore/sync";
import type { NormalizedMatch } from "@/lib/pandascore/types";

describe("PandaScore sync writes", () => {
  it("wraps match and opponent writes in a transaction", async () => {
    const tx = {
      match: { upsert: vi.fn().mockResolvedValue({ id: "match-1" }) },
      matchOpponent: {
        deleteMany: vi.fn().mockResolvedValue({ count: 0 }),
        upsert: vi.fn()
      },
      team: { upsert: vi.fn() }
    };
    const db = {
      $transaction: vi.fn(async (callback) => callback(tx))
    };
    const normalized: NormalizedMatch = {
      pandaMatchId: 1,
      slug: "test",
      name: "A vs B",
      leagueName: "League",
      serieName: null,
      tournamentName: null,
      status: "not_started",
      scheduledAt: new Date("2026-05-12T12:00:00.000Z"),
      beginAt: null,
      endAt: null,
      originalScheduledAt: null,
      rescheduled: false,
      numberOfGames: 3,
      winnerPandaTeamId: null,
      winnerName: null,
      rawJson: "{}",
      opponents: []
    };

    await upsertNormalizedMatch(db as never, normalized);

    expect(db.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.match.upsert).toHaveBeenCalledTimes(1);
    expect(tx.matchOpponent.deleteMany).toHaveBeenCalledTimes(1);
  });
});
