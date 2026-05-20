import { describe, expect, it } from "vitest";
import { resolvePrediction } from "@/lib/resolve-core";

describe("result resolution", () => {
  it("awards three points for correct finished predictions", () => {
    expect(resolvePrediction({ status: "pending", selectedPandaTeamId: 10, pointsAwarded: 0 }, { status: "finished", winnerPandaTeamId: 10 })).toEqual({
      status: "correct",
      pointsAwarded: 3
    });
  });

  it("awards zero points for wrong predictions", () => {
    expect(resolvePrediction({ status: "pending", selectedPandaTeamId: 11, pointsAwarded: 0 }, { status: "finished", winnerPandaTeamId: 10 })).toEqual({
      status: "wrong",
      pointsAwarded: 0
    });
  });

  it("does not double-award already resolved predictions", () => {
    expect(resolvePrediction({ status: "correct", selectedPandaTeamId: 10, pointsAwarded: 3 }, { status: "finished", winnerPandaTeamId: 10 })).toBeNull();
  });

  it("voids canceled matches", () => {
    expect(resolvePrediction({ status: "pending", selectedPandaTeamId: 10, pointsAwarded: 0 }, { status: "canceled", winnerPandaTeamId: null })).toEqual({
      status: "void",
      pointsAwarded: 0
    });
  });
});
