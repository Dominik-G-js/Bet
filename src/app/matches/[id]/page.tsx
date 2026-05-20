import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { TeamLogo } from "@/components/ui/team-logo";
import { Sparkline } from "@/components/ui/sparkline";
import { SplitBar } from "@/components/ui/split-bar";
import { PredictionPanel } from "@/components/matches/prediction-panel";
import { getMatchDecisionContext, getMatchDetail } from "@/lib/data";
import { canPredict, getPredictionLockReason, getPredictionLockTime } from "@/lib/prediction-lock";
import { getCurrentUser } from "@/lib/session";
import { formatFullDateTime, percent } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const match = await getMatchDetail(id);
  if (!match) return { title: "Match not found" };

  const [a, b] = match.opponents;
  const matchup = a && b ? `${a.name} vs ${b.name}` : match.name ?? "Match";
  const league = match.leagueName ?? "Pro LoL";
  const title = `${matchup} — ${league}`;
  const description = `Predict ${matchup} (${league}). Make your community pick before lock on Rift Picks.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary", title, description }
  };
}

export default async function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const [match, context] = await Promise.all([getMatchDetail(id, user.id), getMatchDecisionContext(id)]);
  if (!match) notFound();

  const totalPicks = match.predictions.length;
  const lockTime = getPredictionLockTime(match);
  const distribution = match.opponents.map((opponent) => {
    const count = match.predictions.filter((prediction) => prediction.selectedPandaOpponentId === opponent.pandaOpponentId).length;
    return { opponent, count, percentage: percent(count, totalPicks) };
  });
  const communityLeader = distribution.length > 0 ? [...distribution].sort((a, b) => b.count - a.count)[0] : null;
  const [teamA, teamB] = match.opponents;
  const formA = context?.teamForms.find((item) => item.opponentId === teamA?.id);
  const formB = context?.teamForms.find((item) => item.opponentId === teamB?.id);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="panel rounded-sm">
        <div className="rule" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge tone={match.status}>{match.status.replace("_", " ")}</Badge>
                {match.rescheduled ? <Badge tone="postponed">Rescheduled</Badge> : null}
                {match.resolvedAt ? <Badge tone="resolved">Resolved</Badge> : null}
              </div>
              <h1 className="mt-4 font-display text-3xl font-bold uppercase tracking-wide sm:text-5xl">{match.name ?? "Match detail"}</h1>
              <p className="mt-3 text-sm uppercase tracking-widest text-muted">{match.leagueName ?? "League"} {match.serieName ? `/ ${match.serieName}` : ""} {match.tournamentName ? `/ ${match.tournamentName}` : ""}</p>
            </div>
            <div className="panel-raised rounded-sm p-4 text-sm text-muted">
              <p className="tnum">Scheduled: {formatFullDateTime(match.scheduledAt)}</p>
              <p className="tnum">Begin: {formatFullDateTime(match.beginAt)}</p>
              <p className="tnum">End: {formatFullDateTime(match.endAt)}</p>
              {match.originalScheduledAt ? <p className="tnum">Original: {formatFullDateTime(match.originalScheduledAt)}</p> : null}
              <p>Series: {match.numberOfGames ? `Best of ${match.numberOfGames}` : "TBD"}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
            {match.opponents.map((opponent, index) => (
              <div key={opponent.id} className={`panel-raised rounded-sm p-5 ${index === 1 ? "md:text-right" : ""}`}>
                <div className={`flex items-center gap-4 ${index === 1 ? "md:flex-row-reverse" : ""}`}>
                  <TeamLogo src={opponent.imageUrl} name={opponent.name} acronym={opponent.acronym} />
                  <div>
                    <h2 className="font-display text-xl font-semibold uppercase tracking-wide">{opponent.name}</h2>
                    <p className="text-xs uppercase tracking-widest text-muted">{opponent.acronym ?? "Professional team"}</p>
                  </div>
                </div>
                {match.winnerPandaTeamId === opponent.pandaTeamId ? <Badge tone="finished" className="mt-4">Winner</Badge> : null}
              </div>
            ))}
            {match.opponents.length === 2 ? <div className="hidden text-center font-display text-sm font-semibold uppercase tracking-widest text-muted md:block">VS</div> : null}
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="panel rounded-sm p-5 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Decision center</h2>

          {teamA && teamB ? (
            <div className="mt-5 panel-raised rounded-sm p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted">Form-based lean</p>
              <SplitBar
                left={{ label: teamA.acronym ?? teamA.name, value: formA?.winRate ?? 0, tone: "accent" }}
                right={{ label: teamB.acronym ?? teamB.name, value: formB?.winRate ?? 0, tone: "win" }}
              />
            </div>
          ) : null}

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="panel-raised rounded-sm p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Series context</p>
              <p className="mt-3 font-display text-2xl font-bold">{match.numberOfGames ? `BO${match.numberOfGames}` : "BO?"}</p>
              <p className="mt-1 text-sm text-muted">{match.leagueName ?? "League"} {match.tournamentName ? `/ ${match.tournamentName}` : ""}</p>
            </div>
            <div className="panel-raised rounded-sm p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Community lean</p>
              <p className="mt-3 font-display text-2xl font-bold">{communityLeader && totalPicks > 0 ? communityLeader.opponent.acronym ?? communityLeader.opponent.name : "No lean"}</p>
              <p className="mt-1 text-sm text-muted">{communityLeader && totalPicks > 0 ? `${communityLeader.percentage}% of ${totalPicks} pick${totalPicks === 1 ? "" : "s"}` : "Be the first to call it."}</p>
            </div>
            <div className="panel-raised rounded-sm p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Head-to-head</p>
              {context && context.headToHead.total > 0 && teamA && teamB ? (
                <div className="mt-3">
                  <SplitBar
                    left={{ label: teamA.acronym ?? "A", value: context.headToHead.teamAWins, tone: "accent" }}
                    right={{ label: teamB.acronym ?? "B", value: context.headToHead.teamBWins, tone: "win" }}
                  />
                  <p className="mt-2 tnum text-xs text-muted">{context.headToHead.total} cached meetings</p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted">No cached meetings yet.</p>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {match.opponents.map((opponent) => {
              const form = context?.teamForms.find((item) => item.opponentId === opponent.id);
              return (
                <div key={opponent.id} className="panel-raised rounded-sm p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <TeamLogo src={opponent.imageUrl} name={opponent.name} acronym={opponent.acronym} />
                      <div>
                        <p className="font-display font-semibold uppercase tracking-wide">{opponent.name}</p>
                        <p className="text-xs uppercase tracking-widest text-muted">Recent form</p>
                      </div>
                    </div>
                    {form && form.formSeries.length > 1 ? <Sparkline values={form.formSeries} /> : null}
                  </div>
                  <p className="mt-3 tnum text-sm text-muted">{form?.recentMatches ? `${form.wins}/${form.recentMatches} wins · ${form.winRate}% win rate` : "No cached finished matches yet."}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel rounded-sm p-5">
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Community picks</h2>
          <div className="mt-5 space-y-4">
            {totalPicks === 0 ? (
              <p className="text-sm text-muted">No community picks yet. Be the first to call it.</p>
            ) : (
              distribution.map(({ opponent, count, percentage }) => (
                <div key={opponent.id}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-semibold uppercase tracking-wide">{opponent.name}</span>
                    <span className="tnum text-muted">{percentage}% ({count})</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-sm bg-surfaceRaised">
                    <div className="h-full bg-accent" style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
          {totalPicks > 0 ? (
            <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
              Call the minority side and win → <span className="font-bold text-accent">Underdog +2</span>. A 3+ win streak adds <span className="font-bold text-accent">+1</span>.
            </p>
          ) : null}
        </section>

        <aside className="panel rounded-sm p-5">
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Your prediction</h2>
          <div className="mt-4">
            <PredictionPanel
              matchId={match.id}
              opponents={match.opponents.map((opponent) => ({ pandaOpponentId: opponent.pandaOpponentId, name: opponent.name, acronym: opponent.acronym }))}
              userPrediction={match.userPrediction}
              lockedReason={getPredictionLockReason(match)}
              canPredict={canPredict(match)}
              lockTime={lockTime}
            />
          </div>
        </aside>
      </div>

      {process.env.NODE_ENV === "development" ? (
        <details className="panel mt-6 rounded-sm p-5">
          <summary className="cursor-pointer text-sm font-bold uppercase tracking-wide text-muted">Raw debug JSON</summary>
          <pre className="mt-4 max-h-96 overflow-auto text-xs text-muted">{match.rawJson}</pre>
        </details>
      ) : null}
    </main>
  );
}
