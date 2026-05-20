import { describe, expect, it } from "vitest";
import { canPredict, getPredictionLockReason } from "@/lib/prediction-lock";

describe("prediction lock rules", () => {
  it("allows not_started matches before scheduled lock time", () => {
    expect(canPredict({
      status: "not_started",
      scheduledAt: new Date("2026-01-01T12:00:00Z"),
      opponents: [{}, {}]
    }, new Date("2026-01-01T11:59:00Z"))).toBe(true);
  });

  it("locks at scheduled start time", () => {
    const match = { status: "not_started", scheduledAt: new Date("2026-01-01T12:00:00Z"), opponents: [{}, {}] };
    expect(canPredict(match, new Date("2026-01-01T12:00:00Z"))).toBe(false);
    expect(getPredictionLockReason(match, new Date("2026-01-01T12:00:00Z"))).toContain("locked");
  });

  it("rejects live matches and non-two-team matches", () => {
    expect(canPredict({ status: "running", opponents: [{}, {}] })).toBe(false);
    expect(canPredict({ status: "not_started", opponents: [{}] })).toBe(false);
  });
});
