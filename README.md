# Rift Picks

Rift Picks is a free community prediction app for professional League of Legends esports matches. Users pick winners before match start, predictions lock at match time, finished results are resolved from PandaScore data, and correct picks award leaderboard points.

This is not a gambling or betting product. There are no deposits, withdrawals, odds, wagers, paid predictions, loot boxes, or financial rewards.

## Screenshots

| Dashboard | Match detail |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Match detail with form-based lean, head-to-head split bar and form sparklines](docs/screenshots/match-detail.png) |

| Leaderboard | Profile |
|---|---|
| ![Leaderboard with medal ranks, accuracy meter and season range](docs/screenshots/leaderboard.png) | ![Profile with accuracy trend sparkline and per-league accuracy](docs/screenshots/profile.png) |

OpenGraph card used for social sharing:

![OpenGraph image](docs/screenshots/opengraph.png)

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS with custom UI primitives
- Prisma ORM
- SQLite for local development
- PostgreSQL-ready relational schema design
- Zod request validation
- PandaScore REST API, server-side only
- Vitest for pure business-rule tests

## Setup

```bash
npm install
copy .env.example .env.local
npm run prisma:generate
npm run db:push
npm run db:seed
npm run dev
```

Open http://localhost:3000.

## Environment

`.env.local`:

```bash
DATABASE_URL="file:./dev.db"
PANDASCORE_TOKEN=replace_me_with_real_token
SYNC_SECRET=replace_me_with_long_random_secret
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`NEXT_PUBLIC_SITE_URL` is the public base URL used for metadata, OpenGraph, the
sitemap and robots files. In production set it to the deployed origin (for
example `https://riftpicks.example.com`).

When `PANDASCORE_TOKEN` is missing or left as `replace_me_with_real_token`, the app uses deterministic demo data and displays a `Demo data` badge.

To enable live PandaScore data, create a PandaScore API token and set:

```bash
PANDASCORE_TOKEN=your_real_token
```

The token is read only on the server. Do not use `NEXT_PUBLIC_` for this token.

`SYNC_SECRET` protects production sync endpoints. Cron callers should send:

```bash
Authorization: Bearer your_sync_secret
```

## Commands

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm run test
npm run a11y          # axe-core accessibility audit against a running server
npm run db:push
npm run db:seed
npm run sync:matches
npm run sync:resolve
```

## Scoring rules

Correct picks earn a base of **3 points**. Two situational bonuses apply at
resolve time and are derived only from community lean and the user's own
history — never from odds, wagers, or money (see Legal Note):

| Bonus      | Trigger                                                   | Points |
|------------|-----------------------------------------------------------|--------|
| Base       | Pick the winner                                           | +3     |
| Underdog   | Correct pick had < 50% of community picks on that team    | +2     |
| Streak     | User had 3+ consecutive correct picks before this match   | +1     |

All bonuses are stacked when applicable. Wrong picks award 0; canceled matches
void the prediction (0 points). Resolution is idempotent — re-running
`POST /api/sync/resolve` never re-awards points for already-resolved picks.

Rank tiers progress Rookie → Analyst → Shotcaller → Strategist → Rift Master →
Challenger. The leaderboard supports `all`, `season` (current month), `7d` and
`30d` ranges.

## Architecture Notes

- `src/lib/pandascore/*` contains the server-only PandaScore client, types, normalization, and sync logic.
- `src/lib/prediction-lock.ts` contains pure prediction lock rules used by API and UI.
- `src/lib/scoring.ts` resolves finished and canceled matches idempotently.
- `src/lib/session.ts` creates anonymous local users with an HTTP-only cookie.
- `src/app/api/*` routes validate input with Zod and re-check server-side lock state before mutations.
- Match data is cached in the database; page loads do not call PandaScore directly.
- Development-only sync buttons are hidden outside `NODE_ENV=development`; production sync calls require `SYNC_SECRET`.
- Shareable, non user-scoped reads (`getMatchCounts`, `getLeaderboard`, `getLastSyncTime`) are wrapped in `unstable_cache` with tags `matches` / `leaderboard`. Sync API routes call `revalidateTag(..., "max")` after writes so cached pages refresh without a server restart.
- The dashboard streams in three `<Suspense>` regions (hero, match center, sidebar) so the shell paints before DB-heavy data resolves. `getUserStats` is wrapped in React `cache()` so multiple streamed components share one DB hit per request.
- `src/app/manifest.ts`, `src/app/sitemap.ts`, `src/app/robots.ts` and `src/app/opengraph-image.tsx` provide PWA, SEO and social metadata. The match detail page generates dynamic metadata (`TeamA vs TeamB — League`) via `generateMetadata`.
- `scripts/a11y.mjs` runs `@axe-core/playwright` against the dashboard, leaderboard, profile and match detail (desktop + mobile) and exits non-zero on serious/critical WCAG findings.
- `.github/workflows/ci.yml` runs typecheck, lint, tests, the production build and the a11y audit on every push and pull request.

## Production Notes

- Run `POST /api/sync/matches` from a cron every few minutes for upcoming/live/recent results.
- Run `POST /api/sync/resolve` after match sync to settle finished and canceled matches.
- The Prisma schema uses standard relational fields and constraints so it can be ported to PostgreSQL by changing the datasource provider and `DATABASE_URL`.
- Mutating user routes enforce same-origin protection. Keep the app on a dedicated trusted origin and use HTTPS in production.

## Legal Note

Rift Picks is designed as a free community prediction and leaderboard application. It must not be extended with real-money betting, odds wagering, deposits, withdrawals, paid predictions, loot boxes, or financial reward systems.
