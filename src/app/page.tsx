import { Suspense } from "react";
import { DashboardHero } from "@/components/layout/dashboard-hero";
import { DevSync } from "@/components/layout/dev-sync";
import { MatchTabs } from "@/components/layout/tabs";
import { LeaderboardPreview } from "@/components/leaderboard/leaderboard-preview";
import { MatchList } from "@/components/matches/match-list";
import { RecentResults } from "@/components/matches/recent-results";
import { TodaysPicks } from "@/components/matches/todays-picks";
import { MyPicksPreview } from "@/components/profile/my-picks-preview";
import { Pagination } from "@/components/ui/pagination";
import { HeroSkeleton, SidebarSkeleton, SkeletonRows } from "@/components/ui/skeleton";
import { OnboardingModal } from "@/components/profile/onboarding-modal";
import {
  getLeaderboard,
  getLastSyncTime,
  getLockedUpcomingMatches,
  getMatchCounts,
  getMatchesForTab,
  getPagedMatchesForTab,
  getRecentResolvedRecap,
  getTodayPickMatches,
  getUserRankContext,
  getUserStats
} from "@/lib/data";
import { hasPandaScoreToken } from "@/lib/pandascore/client";
import { getCurrentUser } from "@/lib/session";
import { formatDateTime } from "@/lib/utils";
import { matchTabSchema } from "@/lib/validation";

const PAGE_SIZE = 18;

type Tab = "upcoming" | "live" | "results";

async function HeroSection({ userId, displayName, demoMode }: { userId: string; displayName: string; demoMode: boolean }) {
  const [stats, rankContext, lastSync, recap, counts] = await Promise.all([
    getUserStats(userId),
    getUserRankContext(userId, "all"),
    getLastSyncTime(),
    getRecentResolvedRecap(userId),
    getMatchCounts()
  ]);
  return (
    <DashboardHero
      displayName={displayName}
      accuracy={stats.accuracy}
      points={stats.points}
      rankTitle={stats.rank.title}
      nextRankTitle={stats.rank.nextTitle}
      nextRankAt={stats.rank.nextAt}
      leaderboardRank={rankContext.rank}
      pointsToNextRank={rankContext.pointsToNext}
      recentRecap={recap}
      demoMode={demoMode}
      lastSyncedAt={lastSync ? formatDateTime(lastSync) : "not yet"}
      counts={counts}
      streak={stats.currentStreak}
    />
  );
}

async function MatchCenter({ tab, requestedPage, userId }: { tab: Tab; requestedPage: number; userId: string }) {
  const [{ matches, total }, counts, lockedMatches, todayMatches] = await Promise.all([
    getPagedMatchesForTab(tab, requestedPage, PAGE_SIZE, userId),
    getMatchCounts(),
    tab === "upcoming" ? getLockedUpcomingMatches(userId) : Promise.resolve([]),
    tab === "upcoming" ? getTodayPickMatches(userId) : Promise.resolve([])
  ]);

  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const currentPage = Math.min(requestedPage, totalPages);
  const firstShown = total === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(currentPage * PAGE_SIZE, total);
  const pageHref = (target: number) => `/?tab=${tab}&page=${target}#match-center`;

  return (
    <section>
      {tab === "upcoming" ? <TodaysPicks matches={todayMatches} /> : null}
      <div id="match-center" className="mb-4 flex flex-wrap items-end justify-between gap-3 scroll-mt-20">
        <div>
          <h2 className="font-display text-2xl font-semibold uppercase tracking-wide">Match center</h2>
          <p className="mt-1 text-sm text-muted">
            {tab === "upcoming" ? `${counts.locked} locked matches hidden from the main list.` : "Picks lock server-side when the match starts."}
          </p>
        </div>
        {total > 0 ? (
          <p className="tnum text-xs font-semibold uppercase tracking-widest text-muted">
            Showing {firstShown}–{lastShown} of {total}
          </p>
        ) : null}
      </div>
      <MatchList
        matches={matches}
        emptyTitle={tab === "upcoming" ? "No upcoming matches" : tab === "live" ? "No live matches" : "No recent results"}
        emptyMessage={
          tab === "live"
            ? "PandaScore is not reporting any currently running LoL matches right now."
            : tab === "results"
              ? "No finished matches are cached yet. Sync results after matches complete."
              : "No upcoming matches are cached yet. Run sync or check the PandaScore token."
        }
      />
      {totalPages > 1 ? (
        <Pagination
          prevHref={pageHref(currentPage - 1)}
          nextHref={pageHref(currentPage + 1)}
          prevDisabled={currentPage === 1}
          nextDisabled={currentPage === totalPages}
          label={`Page ${currentPage} / ${totalPages}`}
        />
      ) : null}
      {tab === "upcoming" && lockedMatches.length > 0 ? (
        <section className="mt-8">
          <div className="mb-4">
            <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Locked / waiting for update</h2>
            <p className="mt-1 text-sm text-muted">These matches passed their scheduled lock time, but PandaScore has not moved them to live or results yet.</p>
          </div>
          <MatchList
            matches={lockedMatches}
            emptyTitle="No locked matches"
            emptyMessage="Locked matches will appear here when their scheduled start has passed."
          />
        </section>
      ) : null}
    </section>
  );
}

async function DashboardSidebar({ userId }: { userId: string }) {
  const [stats, leaderboard, recentResults] = await Promise.all([
    getUserStats(userId),
    getLeaderboard("all"),
    getMatchesForTab("results")
  ]);
  return (
    <div className="space-y-5">
      <MyPicksPreview predictions={stats.predictions} />
      <LeaderboardPreview rows={leaderboard} />
      <RecentResults matches={recentResults} />
      <DevSync />
    </div>
  );
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ tab?: string; page?: string }> }) {
  const params = await searchParams;
  const tab = matchTabSchema.catch("upcoming").parse(params.tab);
  const requestedPage = Math.max(Number(params.page ?? 1) || 1, 1);
  const user = await getCurrentUser();
  const counts = await getMatchCounts();
  const demoMode = !hasPandaScoreToken();

  return (
    <main className="mx-auto max-w-[1320px] px-5 py-6 lg:px-6">
      <OnboardingModal displayName={user.displayName} shouldShow={user.displayName.startsWith("Rift Rookie")} />

      <Suspense fallback={<HeroSkeleton />}>
        <HeroSection userId={user.id} displayName={user.displayName} demoMode={demoMode} />
      </Suspense>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <MatchTabs active={tab} counts={counts} />
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">All times display in your browser timezone.</p>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_420px]">
        <Suspense fallback={<SkeletonRows />}>
          <MatchCenter tab={tab} requestedPage={requestedPage} userId={user.id} />
        </Suspense>
        <Suspense fallback={<SidebarSkeleton />}>
          <DashboardSidebar userId={user.id} />
        </Suspense>
      </div>
    </main>
  );
}
