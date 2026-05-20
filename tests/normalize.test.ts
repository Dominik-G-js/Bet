import { describe, expect, it } from "vitest";
import { normalizePandaMatch } from "@/lib/pandascore/normalize";

describe("PandaScore normalization", () => {
  it("handles missing logos and ignores missing opponents", () => {
    const match = normalizePandaMatch({
      id: 1,
      status: "not_started",
      scheduled_at: "2026-01-01T12:00:00Z",
      opponents: [
        { opponent: { id: 10, name: "Team A", acronym: "A", image_url: null } },
        { opponent: null }
      ]
    });

    expect(match.opponents).toHaveLength(1);
    expect(match.opponents[0]?.imageUrl).toBeNull();
    expect(match.scheduledAt?.toISOString()).toBe("2026-01-01T12:00:00.000Z");
  });
});
