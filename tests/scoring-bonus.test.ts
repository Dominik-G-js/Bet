import { describe, expect, it } from "vitest";
import { resolvePrediction } from "@/lib/resolve-core";

const pending = { status: "pending", selectedPandaTeamId: 10, pointsAwarded: 0 };
const finished = { status: "finished", winnerPandaTeamId: 10 };

describe("scoring bonuses", () => {
  it("awards base 3 for a correct pick with no context", () => {
    expect(resolvePrediction(pending, finished)).toEqual({ status: "correct", pointsAwarded: 3 });
  });

  it("adds underdog bonus when the user went against the crowd", () => {
    expect(resolvePrediction(pending, finished, { communityShare: 0.3 })).toEqual({
      status: "correct",
      pointsAwarded: 5
    });
  });

  it("does not add underdog bonus when the pick was the crowd favorite", () => {
    expect(resolvePrediction(pending, finished, { communityShare: 0.7 })).toEqual({
      status: "correct",
      pointsAwarded: 3
    });
  });

  it("treats an exact 50% share as not an underdog", () => {
    expect(resolvePrediction(pending, finished, { communityShare: 0.5 })).toEqual({
      status: "correct",
      pointsAwarded: 3
    });
  });

  it("adds streak bonus at or above the streak minimum", () => {
    expect(resolvePrediction(pending, finished, { priorStreak: 3 })).toEqual({
      status: "correct",
      pointsAwarded: 4
    });
  });

  it("does not add streak bonus below the streak minimum", () => {
    expect(resolvePrediction(pending, finished, { priorStreak: 2 })).toEqual({
      status: "correct",
      pointsAwarded: 3
    });
  });

  it("stacks underdog and streak bonuses", () => {
    expect(resolvePrediction(pending, finished, { communityShare: 0.2, priorStreak: 5 })).toEqual({
      status: "correct",
      pointsAwarded: 6
    });
  });

  it("never awards bonuses to a wrong pick", () => {
    expect(
      resolvePrediction({ status: "pending", selectedPandaTeamId: 11, pointsAwarded: 0 }, finished, {
        communityShare: 0.1,
        priorStreak: 9
      })
    ).toEqual({ status: "wrong", pointsAwarded: 0 });
  });

  it("voids canceled matches regardless of context", () => {
    expect(
      resolvePrediction(pending, { status: "canceled", winnerPandaTeamId: null }, { communityShare: 0.1, priorStreak: 9 })
    ).toEqual({ status: "void", pointsAwarded: 0 });
  });

  it("is idempotent: an already-resolved prediction returns null", () => {
    expect(
      resolvePrediction({ status: "correct", selectedPandaTeamId: 10, pointsAwarded: 5 }, finished, {
        communityShare: 0.1,
        priorStreak: 9
      })
    ).toBeNull();
  });
});
