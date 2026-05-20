import type { Metadata } from "next";
import Link from "next/link";
import { getLeaderboard, getUserRankContext } from "@/lib/data";
import { getCurrentUser } from "@/lib/session";
import { formatDateTime } from "@/lib/utils";
import { leaderboardRangeSchema } from "@/lib/validation";
import { MeterBar } from "@/components/ui/split-bar";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Top community predictors ranked by resolved prediction points on Rift Picks."
};

const filters = [
  { key: "all", label: "All time" },
  { key: "season", label: "Season" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" }
] as const;

const medal = ["text-accent", "text-white", "text-muted"];

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const params = await searchParams;
  const range = leaderboardRangeSchema.catch("all").parse(params.range);
  const user = await getCurrentUser();
  const [rows, rankContext] = await Promise.all([getLeaderboard(range), getUserRankContext(user.id, range)]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold uppercase tracking-wide">Leaderboard</h1>
          <p className="mt-2 text-sm text-muted">
            Ranked by resolved community prediction points. {rankContext.rank ? `You are #${rankContext.rank}${rankContext.pointsToNext ? `, ${rankContext.pointsToNext} points from the next rank` : ""}.` : "Make a resolved pick to enter the board."}
          </p>
        </div>
        <div className="inline-grid grid-cols-2 rounded-sm border border-line bg-surface p-1 sm:grid-cols-4">
          {filters.map((filter) => (
            <Link key={filter.key} href={`/leaderboard?range=${filter.key}`} className={`focus-ring rounded-sm px-3 py-2 text-sm font-bold uppercase tracking-wide ${range === filter.key ? "bg-accent text-ink" : "text-muted hover:text-white"}`}>
              {filter.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="panel overflow-hidden rounded-sm">
        <div className="rule" />
        <div className="hidden grid-cols-[64px_1.6fr_repeat(5,1fr)_1.4fr] gap-3 border-b border-line bg-surfaceRaised px-5 py-3 text-xs font-bold uppercase tracking-widest text-muted lg:grid">
          <span>Rank</span><span>Nickname</span><span>Points</span><span>Correct</span><span>Wrong</span><span>Streak</span><span>Total</span><span>Accuracy</span>
        </div>
        <div className="divide-y divide-line">
          {rows.map((row, index) => (
            <div key={row.userId} className="grid gap-3 px-5 py-4 lg:grid-cols-[64px_1.6fr_repeat(5,1fr)_1.4fr] lg:items-center">
              <span className={`font-display text-2xl font-bold tnum ${medal[index] ?? "text-muted"}`}>{index + 1}</span>
              <div>
                <p className="font-display font-semibold uppercase tracking-wide">{row.nickname}</p>
                <p className="text-xs text-muted">Last pick: {row.lastPredictionDate ? formatDateTime(row.lastPredictionDate) : "none"}</p>
              </div>
              <span className="tnum font-display text-lg font-bold text-accent">{row.points}</span>
              <span className="tnum text-win">{row.correct}</span>
              <span className="tnum text-loss">{row.wrong}</span>
              <span className="tnum">{row.currentStreak}</span>
              <span className="tnum text-muted">{row.total}</span>
              <div>
                <p className="mb-1.5 tnum text-sm font-semibold">{row.accuracy}%</p>
                <MeterBar value={row.accuracy} />
              </div>
            </div>
          ))}
          {rows.length === 0 ? <div className="p-10 text-center text-muted">No leaderboard data yet. Make a resolved pick to enter the board.</div> : null}
        </div>
      </div>
    </main>
  );
}
