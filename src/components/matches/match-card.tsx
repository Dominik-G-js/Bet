import Link from "next/link";
import { CalendarClock } from "lucide-react";
import type { Match, MatchOpponent, Prediction } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { TeamLogo } from "@/components/ui/team-logo";
import { PredictionPanel } from "@/components/matches/prediction-panel";
import { canPredict, getPredictionLockReason, getPredictionLockTime } from "@/lib/prediction-lock";
import { cn, formatDateTime, formatDurationUntil } from "@/lib/utils";

type MatchCardProps = {
  match: Match & {
    opponents: MatchOpponent[];
    predictions?: Prediction[];
  };
};

function statusText(status: string) {
  if (status === "not_started") return "Upcoming";
  return status.replace("_", " ");
}

export function MatchCard({ match }: MatchCardProps) {
  const opponents = match.opponents;
  const userPrediction = match.predictions?.[0] ?? null;
  const allowed = canPredict(match);
  const reason = getPredictionLockReason(match);
  const lockTime = getPredictionLockTime(match);
  const winnerId = match.winnerPandaTeamId;

  return (
    <article className="overflow-hidden border-b border-line transition duration-150 last:border-b-0 hover:bg-surfaceRaised">
      <div className="match-row-grid grid gap-4 px-4 py-4 lg:items-center">
        <div className="text-sm">
          <div className="flex items-center gap-2 text-white lg:block">
            <CalendarClock className="text-muted lg:hidden" size={14} aria-hidden="true" />
            <span className="tnum font-semibold">{formatDateTime(match.scheduledAt ?? match.beginAt)}</span>
          </div>
          <p className="mt-1 text-xs font-bold uppercase tracking-wide text-accent">{match.numberOfGames ? `BO${match.numberOfGames}` : "BO?"}</p>
        </div>

        {opponents.length === 2 ? (
          <>
            {opponents.map((opponent, index) => {
              const isWinner = winnerId && opponent.pandaTeamId === winnerId;
              return (
                <div key={opponent.id} className={cn("flex items-center gap-2.5", index === 1 ? "lg:flex-row-reverse lg:text-right" : "")}>
                  <TeamLogo src={opponent.imageUrl} name={opponent.name} acronym={opponent.acronym} size="sm" />
                  <div className="min-w-0">
                    <Link href={`/matches/${match.id}`} className="focus-ring block truncate rounded-sm font-display text-base font-semibold uppercase tracking-wide hover:text-accent">
                      {opponent.name}
                    </Link>
                    <div className={cn("mt-1 flex items-center gap-2 text-xs text-muted", index === 1 ? "lg:justify-end" : "")}>
                      <span>{opponent.acronym ?? "PRO"}</span>
                      {isWinner ? <Badge tone="finished" className="py-0.5">Winner</Badge> : null}
                    </div>
                  </div>
                </div>
              );
            }).reduce<React.ReactNode[]>((items, item, index) => {
              if (index === 1) {
                items.push(
                  <div key="vs" className="hidden text-center font-display text-xs font-semibold uppercase tracking-[0.2em] text-muted lg:block">
                    vs
                  </div>
                );
              }
              items.push(item);
              return items;
            }, [])}
          </>
        ) : (
          <div className="rounded-sm border border-amber-300/20 bg-amber-300/10 p-4 text-sm text-amber-100 lg:col-span-3">
            No opponents available for this match.
          </div>
        )}

        <div className="flex min-w-0 flex-wrap items-center gap-1.5 lg:justify-center">
          {match.resolvedAt ? (
            <Badge tone="resolved" className="px-2 py-1 text-[10px]">Resolved</Badge>
          ) : null}
          {allowed && lockTime ? (
            <Badge tone="locked" className="px-2 py-1 text-[10px]">Locks in {formatDurationUntil(lockTime)}</Badge>
          ) : null}
          {userPrediction && !match.resolvedAt ? (
            <Badge tone="resolved" className="px-2 py-1 text-[10px]">Picked</Badge>
          ) : null}
          {match.rescheduled && match.status === "not_started" ? (
            <Badge tone="postponed" className="px-2 py-1 text-[10px]">Resched.</Badge>
          ) : (
            <Badge tone={match.status} className="px-2 py-1 text-[10px]">{statusText(match.status)}</Badge>
          )}
        </div>

        <PredictionPanel
          matchId={match.id}
          opponents={opponents.map((opponent) => ({ pandaOpponentId: opponent.pandaOpponentId, name: opponent.name, acronym: opponent.acronym }))}
          userPrediction={userPrediction}
          lockedReason={reason}
          canPredict={allowed}
          lockTime={lockTime}
        />
      </div>
    </article>
  );
}
