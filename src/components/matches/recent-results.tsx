import Link from "next/link";
import type { Match, MatchOpponent } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

export function RecentResults({
  matches
}: {
  matches: Array<Match & { opponents: MatchOpponent[] }>;
}) {
  return (
    <aside className="panel rounded-sm p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold uppercase tracking-widest">Recent results</h2>
        <Link href="/?tab=results" className="focus-ring rounded-sm text-sm font-bold uppercase tracking-wide text-muted hover:text-accent">
          View all
        </Link>
      </div>
      <div className="mt-5 overflow-hidden rounded-sm border border-line">
        {matches.slice(0, 5).map((match) => {
          const first = match.opponents[0];
          const second = match.opponents[1];
          const won = match.winnerPandaTeamId ? match.opponents.find((opponent) => opponent.pandaTeamId === match.winnerPandaTeamId) : null;
          return (
            <Link
              key={match.id}
              href={`/matches/${match.id}`}
              className="focus-ring grid grid-cols-[72px_1fr_34px_1fr] items-center gap-2 border-b border-line bg-surfaceRaised px-3 py-3 text-sm last:border-b-0 hover:bg-surface"
            >
              <Badge tone={match.status === "finished" ? "finished" : "canceled"}>{match.status === "finished" ? "Win" : "Void"}</Badge>
              <span className="truncate font-display font-semibold uppercase tracking-wide">{first?.acronym ?? first?.name ?? "TBD"}</span>
              <span className="text-center text-xs font-bold text-muted">vs</span>
              <span className="truncate text-right font-display font-semibold uppercase tracking-wide">{second?.acronym ?? second?.name ?? "TBD"}</span>
              <span className="col-span-4 truncate text-xs text-muted">Winner: {won?.name ?? match.winnerName ?? "No winner"}</span>
            </Link>
          );
        })}
        {matches.length === 0 ? <p className="p-4 text-sm text-muted">No results yet.</p> : null}
      </div>
    </aside>
  );
}
