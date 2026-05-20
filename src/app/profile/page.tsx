import type { Metadata } from "next";
import { NicknameForm } from "@/components/profile/nickname-form";
import { Badge } from "@/components/ui/badge";
import { Sparkline } from "@/components/ui/sparkline";
import { Pagination } from "@/components/ui/pagination";
import { MeterBar } from "@/components/ui/split-bar";
import { getUserStats } from "@/lib/data";
import { getEarnedBadges } from "@/lib/gamification";
import { getCurrentUser } from "@/lib/session";
import { formatDateTime, percent, runningPercentageSeries } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your anonymous Rift Picks prediction history, accuracy trend and rank tier."
};

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const params = await searchParams;
  const page = Math.max(Number(params.page ?? 1) || 1, 1);
  const perPage = 8;
  const user = await getCurrentUser();
  const stats = await getUserStats(user.id);
  const badges = getEarnedBadges(stats);
  const history = stats.predictions.slice((page - 1) * perPage, page * perPage);
  const hasNext = page * perPage < stats.predictions.length;

  const resolved = [...stats.predictions]
    .filter((prediction) => prediction.status === "correct" || prediction.status === "wrong")
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const accuracySeries = runningPercentageSeries(resolved, (prediction) => prediction.status === "correct");

  const leagueMap = new Map<string, { correct: number; total: number }>();
  for (const prediction of resolved) {
    const league = prediction.match.leagueName ?? "Other";
    const entry = leagueMap.get(league) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (prediction.status === "correct") entry.correct += 1;
    leagueMap.set(league, entry);
  }
  const leagueStats = Array.from(leagueMap.entries())
    .map(([league, value]) => ({ league, accuracy: percent(value.correct, value.total), ...value }))
    .sort((a, b) => b.total - a.total || b.accuracy - a.accuracy)
    .slice(0, 6);

  const cards = [
    ["Total points", stats.points],
    ["Accuracy", `${stats.accuracy}%`],
    ["Correct", stats.correct],
    ["Wrong", stats.wrong],
    ["Pending", stats.pending],
    ["Current streak", stats.currentStreak]
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-display text-4xl font-bold uppercase tracking-wide">Profile</h1>
        <p className="mt-2 text-sm text-muted">Anonymous local account stored in an HTTP-only session cookie.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <section className="space-y-6">
          <NicknameForm displayName={user.displayName} />
          <div className="grid grid-cols-2 gap-3">
            {cards.map(([label, value]) => (
              <div key={label} className="panel rounded-sm p-4">
                <p className="tnum font-display text-2xl font-bold">{value}</p>
                <p className="mt-1 text-xs uppercase tracking-widest text-muted">{label}</p>
              </div>
            ))}
          </div>
          {accuracySeries.length > 1 ? (
            <div className="panel rounded-sm p-4">
              <div className="rule mb-3 w-10" />
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Accuracy trend</p>
              <div className="mt-3 flex items-end justify-between gap-4">
                <p className="tnum font-display text-3xl font-bold text-accent">{accuracySeries[accuracySeries.length - 1]}%</p>
                <Sparkline values={accuracySeries} width={160} height={40} />
              </div>
              <p className="mt-2 text-xs text-muted">Running accuracy across {accuracySeries.length} resolved picks.</p>
            </div>
          ) : null}
          {leagueStats.length > 0 ? (
            <div className="panel rounded-sm p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Accuracy by league</p>
              <div className="mt-4 space-y-3">
                {leagueStats.map((row) => (
                  <div key={row.league}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-semibold uppercase tracking-wide">{row.league}</span>
                      <span className="tnum shrink-0 text-muted">{row.accuracy}% · {row.correct}/{row.total}</span>
                    </div>
                    <MeterBar value={row.accuracy} />
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          <div className="panel rounded-sm p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-muted">Rank tier</p>
            <p className="mt-2 font-display text-2xl font-bold text-accent">{stats.rank.title}</p>
            <p className="mt-1 text-sm text-muted">{stats.rank.nextAt ? `${Math.max(stats.rank.nextAt - stats.points, 0)} points to ${stats.rank.nextTitle}` : "Highest tier reached."}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {badges.map((badge) => <Badge key={badge} tone="resolved">{badge}</Badge>)}
              {badges.length === 0 ? <p className="text-sm text-muted">Badges unlock after your first resolved picks.</p> : null}
            </div>
          </div>
        </section>
        <section className="panel rounded-sm p-5">
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Prediction history</h2>
          <div className="mt-5 space-y-3">
            {history.map((prediction) => (
              <div key={prediction.id} className="grid gap-2 panel-raised rounded-sm p-4 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-center">
                <div>
                  <p className="font-semibold">{prediction.match.name ?? "Match"}</p>
                  <p className="text-xs text-muted tnum">{formatDateTime(prediction.createdAt)}</p>
                </div>
                <p className="text-sm text-muted">Pick: <span className="text-white">{prediction.selectedTeamName}</span></p>
                <p className="text-sm text-muted">Winner: <span className="text-white">{prediction.match.winnerName ?? "Pending"}</span></p>
                <div className="flex items-center gap-2">
                  <Badge tone={prediction.status === "correct" ? "finished" : prediction.status === "pending" ? "not_started" : prediction.status === "void" ? "canceled" : "running"}>{prediction.status}</Badge>
                  <span className="tnum text-sm font-bold">+{prediction.pointsAwarded}</span>
                </div>
              </div>
            ))}
            {stats.predictions.length === 0 ? <p className="text-sm text-muted">No predictions yet.</p> : null}
          </div>
          {stats.predictions.length > perPage ? (
            <Pagination
              prevHref={`/profile?page=${Math.max(page - 1, 1)}`}
              nextHref={`/profile?page=${page + 1}`}
              prevDisabled={page === 1}
              nextDisabled={!hasNext}
              label={`Page ${page}`}
            />
          ) : null}
        </section>
      </div>
    </main>
  );
}
