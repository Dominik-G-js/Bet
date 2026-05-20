import { z } from "zod";

export const predictionInputSchema = z.object({
  matchId: z.string().min(1),
  selectedPandaOpponentId: z.number().int().positive()
});

export const predictionPatchSchema = z.object({
  selectedPandaOpponentId: z.number().int().positive()
});

export const profilePatchSchema = z.object({
  displayName: z
    .string()
    .min(2, "Nickname must be at least 2 characters.")
    .max(28, "Nickname must be 28 characters or shorter.")
});

export const matchTabSchema = z.enum(["upcoming", "live", "results"]).default("upcoming");

export const leaderboardRangeSchema = z.enum(["all", "season", "7d", "30d"]).default("all");
