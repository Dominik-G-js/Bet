import Link from "next/link";
import type { LeaderboardRow } from "@/lib/leaderboard";

export function LeaderboardPreview({ rows }: { rows: LeaderboardRow[] }) {
  return (
    <aside className="panel rounded-sm p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold uppercase tracking-widest">Quick leaderboard</h2>
        <Link href="/leaderboard" className="focus-ring rounded-sm text-sm font-bold uppercase tracking-wide text-accent hover:brightness-110">
          View full
        </Link>
      </div>
      <div className="mt-5 overflow-hidden rounded-sm border border-line">
        {rows.slice(0, 5).map((row, index) => (
          <div key={row.userId} className="grid grid-cols-[34px_1fr_72px] items-center gap-3 border-b border-line bg-surfaceRaised px-3 py-3 last:border-b-0">
            <span className="tnum text-center font-display text-sm font-bold text-muted">{index + 1}</span>
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-8 place-items-center rounded-sm bg-accent text-xs font-bold text-ink">{row.nickname.slice(0, 2).toUpperCase()}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{row.nickname}</p>
                <p className="tnum text-xs text-muted">{row.accuracy}% accuracy</p>
              </div>
            </div>
            <span className="tnum text-right font-display text-sm font-bold text-accent">{row.points}</span>
          </div>
        ))}
        {rows.length === 0 ? <p className="p-4 text-sm text-muted">No predictions yet.</p> : null}
      </div>
    </aside>
  );
}
