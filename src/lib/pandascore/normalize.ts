import type { NormalizedMatch, PandaMatch } from "@/lib/pandascore/types";

const supportedStatuses = new Set(["not_started", "running", "finished", "canceled", "postponed"]);

function parseDate(value: string | null | undefined) {
  return value ? new Date(value) : null;
}

function normalizeStatus(status: string | null | undefined) {
  if (!status) return "not_started";
  return supportedStatuses.has(status) ? status : status;
}

export function normalizePandaMatch(match: PandaMatch): NormalizedMatch {
  const opponents = (match.opponents ?? [])
    .map((entry, index) => {
      const team = entry.opponent;
      const teamId = typeof team?.id === "number" ? team.id : null;
      if (!teamId || !team?.name) return null;
      return {
        pandaOpponentId: teamId,
        pandaTeamId: teamId,
        name: team.name,
        acronym: team.acronym ?? null,
        imageUrl: team.image_url ?? null,
        side: index,
        rawJson: JSON.stringify(entry)
      };
    })
    .filter((opponent): opponent is NonNullable<typeof opponent> => opponent !== null)
    .slice(0, 2);

  const scheduledAt = parseDate(match.scheduled_at);
  const originalScheduledAt = parseDate(match.original_scheduled_at);
  const rescheduled =
    Boolean(match.rescheduled) &&
    Boolean(originalScheduledAt) &&
    Boolean(scheduledAt) &&
    originalScheduledAt?.getTime() !== scheduledAt?.getTime();

  return {
    pandaMatchId: match.id,
    slug: match.slug ?? null,
    name: match.name ?? null,
    leagueName: match.league?.name ?? null,
    serieName: match.serie?.name ?? null,
    tournamentName: match.tournament?.name ?? null,
    status: normalizeStatus(match.status),
    scheduledAt,
    beginAt: parseDate(match.begin_at),
    endAt: parseDate(match.end_at),
    originalScheduledAt,
    rescheduled,
    numberOfGames: match.number_of_games ?? null,
    winnerPandaTeamId: match.winner_id ?? null,
    winnerName: match.winner?.name ?? null,
    rawJson: JSON.stringify(match),
    opponents
  };
}
