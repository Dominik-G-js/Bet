import { describe, expect, it } from "vitest";
import { buildLeaderboard, getLeaderboardSince } from "@/lib/leaderboard";

describe("leaderboard calculations", () => {
  it("sorts by points and calculates accuracy", () => {
    const now = new Date();
    const rows = buildLeaderboard([
      { userId: "a", status: "correct", pointsAwarded: 3, createdAt: now, user: { displayName: "Alpha" } },
      { userId: "a", status: "wrong", pointsAwarded: 0, createdAt: now, user: { displayName: "Alpha" } },
      { userId: "b", status: "correct", pointsAwarded: 3, createdAt: now, user: { displayName: "Beta" } },
      { userId: "b", status: "correct", pointsAwarded: 3, createdAt: now, user: { displayName: "Beta" } }
    ]);

    expect(rows[0]?.nickname).toBe("Beta");
    expect(rows[0]?.points).toBe(6);
    expect(rows[1]?.accuracy).toBe(50);
  });

  it("uses resolved leaderboard windows instead of prediction creation windows", () => {
    const now = new Date("2026-05-12T12:00:00.000Z");
    expect(getLeaderboardSince("7d", now)?.toISOString()).toBe("2026-05-05T12:00:00.000Z");
    expect(getLeaderboardSince("all", now)).toBeNull();
  });
});
