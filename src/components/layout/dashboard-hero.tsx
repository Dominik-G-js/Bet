import Link from "next/link";
import { ListOrdered, Target, Trophy, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MeterBar } from "@/components/ui/split-bar";

export function DashboardHero({
  displayName,
  accuracy,
  points,
  rankTitle,
  nextRankTitle,
  nextRankAt,
  leaderboardRank,
  pointsToNextRank,
  recentRecap,
  demoMode,
  lastSyncedAt,
  counts,
  streak
}: {
  displayName: string;
  accuracy: number;
  points: number;
  rankTitle: string;
  nextRankTitle: string | null;
  nextRankAt: number | null;
  leaderboardRank: number | null;
  pointsToNextRank: number | null;
  recentRecap: { total: number; correct: number; points: number };
  demoMode: boolean;
  lastSyncedAt: string;
  counts: { upcoming: number; live: number; results: number; locked: number };
  streak: number;
}) {
  const pointsUntilNextTier = nextRankAt === null ? null : Math.max(nextRankAt - points, 0);
  const tierProgress = nextRankAt && nextRankAt > 0 ? Math.min(Math.round((points / nextRankAt) * 100), 100) : 100;

  const ticker = [
    { label: "Upcoming", value: counts.upcoming },
    { label: "Live", value: counts.live },
    { label: "Results", value: counts.results }
  ];
  const facts = [
    { icon: Target, text: "Pick before kickoff lock" },
    { icon: Trophy, text: "3 points per correct call" },
    { icon: ShieldCheck, text: "Free — no betting, no money" }
  ];

  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_420px]">
      <div className="panel relative flex flex-col overflow-hidden rounded-sm">
        <div className="rule" />
        <div className="flex flex-1 flex-col px-7 py-7">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {demoMode ? <Badge tone="demo">Demo data</Badge> : null}
            <span className="tnum text-xs font-semibold uppercase tracking-widest text-muted">Last sync: {lastSyncedAt}</span>
          </div>
          <h1 className="font-display text-5xl font-bold uppercase leading-none tracking-wide text-white sm:text-6xl">Rift Picks</h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-muted">Predict pro LoL matches. Lock your call before kickoff. Climb the board.</p>

          <ul className="mt-5 grid gap-2 sm:grid-cols-3">
            {facts.map((fact) => (
              <li key={fact.text} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-white">
                <fact.icon size={15} className="shrink-0 text-accent" aria-hidden="true" />
                {fact.text}
              </li>
            ))}
          </ul>

          <div className="mt-auto grid grid-cols-3 divide-x divide-line border-t border-line pt-4">
            {ticker.map((item) => (
              <div key={item.label} className="px-2 text-center first:pl-0 last:pr-0 sm:text-left">
                <p className="tnum font-display text-2xl font-bold text-accent">{item.value}</p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-muted">{item.label}</p>
              </div>
            ))}
          </div>

          <Link
            href="#match-center"
            className="focus-ring mt-5 inline-flex w-fit items-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-ink transition hover:brightness-110"
          >
            Browse matches
          </Link>
        </div>
      </div>

      <aside className="panel rounded-sm p-5">
        <div className="flex items-center gap-4 border-b border-line pb-4">
          <div className="grid size-14 place-items-center rounded-sm bg-accent font-display text-xl font-bold text-ink">
            {displayName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-semibold uppercase tracking-wide text-white">{displayName}</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">{rankTitle} predictor</p>
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-line border-b border-line py-4 text-center">
          <div>
            <p className="tnum font-display text-3xl font-bold text-accent">{accuracy}%</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted">Accuracy</p>
          </div>
          <div>
            <p className="tnum font-display text-3xl font-bold text-white">{points}</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted">Points</p>
          </div>
          <div>
            <p className="tnum font-display text-3xl font-bold text-white">{leaderboardRank ? `#${leaderboardRank}` : "—"}</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted">Rank</p>
          </div>
        </div>
        <div className="py-4">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide">
            <span className="text-white">
              {pointsToNextRank === 0 ? "On top" : pointsToNextRank ? `${pointsToNextRank} pts to climb` : "Make your first pick"}
            </span>
            <span className="tnum text-muted">{tierProgress}%</span>
          </div>
          <MeterBar value={tierProgress} />
          <p className="mt-2 text-xs text-muted">
            {pointsUntilNextTier === null ? "Highest rank tier reached." : `${pointsUntilNextTier} points to ${nextRankTitle}.`}
            {recentRecap.total > 0 ? ` Last 24h: ${recentRecap.correct}/${recentRecap.total} correct, +${recentRecap.points}.` : ""}
          </p>
          {streak >= 1 ? (
            <p className="mt-3 inline-flex items-center gap-2 rounded-sm border border-line bg-surfaceRaised px-3 py-1.5 text-xs font-bold uppercase tracking-wide">
              <span className="tnum text-accent">{streak}</span>
              <span className="text-white">win streak</span>
              <span className="text-muted">{streak >= 3 ? "· +1 bonus active" : `· ${3 - streak} to bonus`}</span>
            </p>
          ) : null}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/profile" className="focus-ring rounded-sm bg-accent px-4 py-2 text-center text-sm font-bold uppercase tracking-wide text-ink transition hover:brightness-110">
            Set nickname
          </Link>
          <Link href="/leaderboard" className="focus-ring inline-flex items-center justify-center gap-2 rounded-sm border border-line bg-surfaceRaised px-4 py-2 text-sm font-bold uppercase tracking-wide text-white transition hover:border-accent">
            <ListOrdered size={15} aria-hidden="true" />
            Board
          </Link>
        </div>
      </aside>
    </section>
  );
}
