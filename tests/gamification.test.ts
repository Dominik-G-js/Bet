import { describe, expect, it } from "vitest";
import { getEarnedBadges, getRankTier } from "@/lib/gamification";

describe("rank tiers", () => {
  it("starts at Rookie and points to Analyst", () => {
    expect(getRankTier(0)).toEqual({ title: "Rookie", minPoints: 0, nextTitle: "Analyst", nextAt: 12 });
  });

  it("promotes to Rift Master at 100 and points to Challenger", () => {
    expect(getRankTier(120)).toEqual({ title: "Rift Master", minPoints: 100, nextTitle: "Challenger", nextAt: 200 });
  });

  it("caps at Challenger with no next tier", () => {
    expect(getRankTier(250)).toEqual({ title: "Challenger", minPoints: 200, nextTitle: null, nextAt: null });
  });
});

describe("earned badges", () => {
  const base = { total: 0, correct: 0, wrong: 0, currentStreak: 0, points: 0, accuracy: 0 };

  it("returns no badges for a fresh user", () => {
    expect(getEarnedBadges(base)).toEqual([]);
  });

  it("awards First pick after any pick", () => {
    expect(getEarnedBadges({ ...base, total: 1 })).toContain("First pick");
  });

  it("awards both streak badges at 5", () => {
    const badges = getEarnedBadges({ ...base, total: 5, currentStreak: 5 });
    expect(badges).toContain("3 streak");
    expect(badges).toContain("5 streak");
  });

  it("requires 10 resolved and 70% accuracy for Sharpshooter", () => {
    expect(getEarnedBadges({ ...base, total: 12, correct: 8, wrong: 2, accuracy: 80 })).toContain("Sharpshooter");
    expect(getEarnedBadges({ ...base, total: 5, correct: 4, wrong: 1, accuracy: 80 })).not.toContain("Sharpshooter");
  });

  it("awards Century at 100 points", () => {
    expect(getEarnedBadges({ ...base, total: 40, correct: 30, points: 100, accuracy: 75 })).toContain("Century");
  });
});
