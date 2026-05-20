import Link from "next/link";
import { Clock3 } from "lucide-react";
import type { Match, MatchOpponent, Prediction } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { TeamLogo } from "@/components/ui/team-logo";
import { getPredictionLockTime } from "@/lib/prediction-lock";
import { formatDurationUntil, formatDateTime } from "@/lib/utils";

type TodayMatch = Match & {
  opponents: MatchOpponent[];
  predictions?: Prediction[];
};

export function TodaysPicks({ matches }: { matches: TodayMatch[] }) {
  return (
    <section className="panel mb-5 overflow-hidden rounded-sm">
      <div className="rule" />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surfaceRaised px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-4 w-1 bg-accent" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-accent">Today&apos;s picks</h2>
        </div>
        <p className="tnum text-xs font-semibold uppercase tracking-wide text-muted">{matches.length} open match{matches.length === 1 ? "" : "es"} before lock</p>
      </div>

      {matches.length === 0 ? (
        <div className="px-4 py-5">
          <p className="text-sm font-semibold text-white">No open matches left today.</p>
          <p className="mt-1 text-xs text-muted">Check upcoming matches or come back after the next PandaScore sync.</p>
        </div>
      ) : (
        <div className="grid gap-px bg-line [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
          {matches.map((match) => {
            const pick = match.predictions?.[0] ?? null;
            const lockTime = getPredictionLockTime(match);
            const teams = match.opponents.slice(0, 2);
            return (
              <Link key={match.id} href={`/matches/${match.id}`} className="focus-ring block bg-surface p-4 transition hover:bg-surfaceRaised">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate font-display text-xs font-semibold uppercase tracking-widest text-muted">{match.leagueName ?? "League"}</p>
                  <Badge tone={pick ? "resolved" : "not_started"} className="text-[10px]">{pick ? "Picked" : "Open"}</Badge>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  {teams.map((team) => (
                    <div key={team.id} className="min-w-0">
                      <TeamLogo src={team.imageUrl} name={team.name} acronym={team.acronym} />
                      <p className="mt-2 max-w-24 truncate font-display text-xs font-semibold uppercase">{team.acronym ?? team.name}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-accent">
                    <Clock3 size={13} aria-hidden="true" />
                    Locks in {formatDurationUntil(lockTime)}
                  </span>
                  <span className="tnum text-muted">{formatDateTime(match.scheduledAt ?? match.beginAt)}</span>
                </div>
                {pick ? <p className="mt-2 truncate text-xs font-semibold text-muted">Your pick: {pick.selectedTeamName}</p> : null}
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
