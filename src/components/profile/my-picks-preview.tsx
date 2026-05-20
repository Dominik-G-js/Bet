import Link from "next/link";
import type { Match, Prediction } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

export function MyPicksPreview({
  predictions
}: {
  predictions: Array<Prediction & { match: Match }>;
}) {
  const pending = predictions
    .filter((prediction) => prediction.status === "pending")
    .slice(0, 5);

  return (
    <aside className="panel rounded-sm p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold uppercase tracking-widest">My picks</h2>
        <Link href="/profile" className="focus-ring rounded-sm text-sm font-bold uppercase tracking-wide text-accent hover:brightness-110">
          History
        </Link>
      </div>

      <div className="mt-5 space-y-2">
        {pending.map((prediction) => (
          <Link
            key={prediction.id}
            href={`/matches/${prediction.matchId}`}
            className="focus-ring block rounded-sm border border-line bg-surfaceRaised px-3 py-3 hover:border-accent"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-sm font-display font-semibold uppercase tracking-wide">{prediction.selectedTeamName}</p>
              <Badge tone="not_started" className="text-[10px]">Pending</Badge>
            </div>
            <p className="mt-1 truncate text-xs text-muted">{prediction.match.name ?? "Match"}</p>
            <p className="mt-1 tnum text-xs text-muted">{formatDateTime(prediction.match.scheduledAt ?? prediction.match.beginAt)}</p>
          </Link>
        ))}
        {pending.length === 0 ? (
          <div className="rounded-sm border border-dashed border-line bg-surfaceRaised p-4">
            <p className="text-sm font-semibold text-white">No pending picks.</p>
            <p className="mt-1 text-xs leading-5 text-muted">Choose an upcoming match to start tracking your calls here.</p>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
