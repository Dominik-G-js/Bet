import { EmptyState } from "@/components/ui/empty-state";
import { MatchCard } from "@/components/matches/match-card";

type MatchListProps = {
  matches: Parameters<typeof MatchCard>[0]["match"][];
  emptyTitle: string;
  emptyMessage: string;
};

export function MatchList({ matches, emptyTitle, emptyMessage }: MatchListProps) {
  if (matches.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  const groups = new Map<string, typeof matches>();
  for (const match of matches) {
    const date = (match.scheduledAt ?? match.beginAt ?? match.createdAt).toISOString().slice(0, 10);
    const key = `${match.leagueName ?? "Other"} - ${date}`;
    groups.set(key, [...(groups.get(key) ?? []), match]);
  }

  return (
    <div className="space-y-6">
      {Array.from(groups.entries()).map(([group, groupMatches]) => {
        const [league, date] = group.split(" - ");
        return (
        <section key={group} className="panel overflow-hidden rounded-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-line bg-surfaceRaised px-4 py-3">
            <span className="h-4 w-1 bg-accent" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-accent">{league}</h2>
            <span className="tnum text-xs font-semibold uppercase tracking-widest text-muted">{date}</span>
          </div>
          <div>
            {groupMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>
        );
      })}
    </div>
  );
}
