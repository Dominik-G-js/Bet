import type { NormalizedMatch } from "@/lib/pandascore/types";

const now = new Date();
const hours = (value: number) => new Date(now.getTime() + value * 60 * 60 * 1000);

export const demoMatches: NormalizedMatch[] = [
  {
    pandaMatchId: 910001,
    slug: "demo-koi-vs-g2",
    name: "KOI vs G2 Esports",
    leagueName: "LEC",
    serieName: "Spring Split",
    tournamentName: "Regular Season",
    status: "not_started",
    scheduledAt: hours(10),
    beginAt: null,
    endAt: null,
    originalScheduledAt: null,
    rescheduled: false,
    numberOfGames: 1,
    winnerPandaTeamId: null,
    winnerName: null,
    rawJson: "{}",
    opponents: [
      { pandaOpponentId: 101, pandaTeamId: 101, name: "KOI", acronym: "KOI", imageUrl: null, side: 0, rawJson: "{}" },
      { pandaOpponentId: 102, pandaTeamId: 102, name: "G2 Esports", acronym: "G2", imageUrl: null, side: 1, rawJson: "{}" }
    ]
  },
  {
    pandaMatchId: 910002,
    slug: "demo-t1-vs-hle",
    name: "T1 vs Hanwha Life",
    leagueName: "LCK",
    serieName: "Summer",
    tournamentName: "Week 1",
    status: "not_started",
    scheduledAt: hours(28),
    beginAt: null,
    endAt: null,
    originalScheduledAt: hours(24),
    rescheduled: true,
    numberOfGames: 3,
    winnerPandaTeamId: null,
    winnerName: null,
    rawJson: "{}",
    opponents: [
      { pandaOpponentId: 201, pandaTeamId: 201, name: "T1", acronym: "T1", imageUrl: null, side: 0, rawJson: "{}" },
      { pandaOpponentId: 202, pandaTeamId: 202, name: "Hanwha Life Esports", acronym: "HLE", imageUrl: null, side: 1, rawJson: "{}" }
    ]
  },
  {
    pandaMatchId: 910003,
    slug: "demo-fnc-vs-bds",
    name: "Fnatic vs Team BDS",
    leagueName: "LEC",
    serieName: "Spring Split",
    tournamentName: "Regular Season",
    status: "running",
    scheduledAt: hours(-1),
    beginAt: hours(-0.5),
    endAt: null,
    originalScheduledAt: null,
    rescheduled: false,
    numberOfGames: 1,
    winnerPandaTeamId: null,
    winnerName: null,
    rawJson: "{}",
    opponents: [
      { pandaOpponentId: 301, pandaTeamId: 301, name: "Fnatic", acronym: "FNC", imageUrl: null, side: 0, rawJson: "{}" },
      { pandaOpponentId: 302, pandaTeamId: 302, name: "Team BDS", acronym: "BDS", imageUrl: null, side: 1, rawJson: "{}" }
    ]
  },
  {
    pandaMatchId: 910004,
    slug: "demo-c9-vs-tl",
    name: "Cloud9 vs Team Liquid",
    leagueName: "LTA North",
    serieName: "Split 1",
    tournamentName: "Playoffs",
    status: "finished",
    scheduledAt: hours(-26),
    beginAt: hours(-25),
    endAt: hours(-23),
    originalScheduledAt: null,
    rescheduled: false,
    numberOfGames: 3,
    winnerPandaTeamId: 402,
    winnerName: "Team Liquid",
    rawJson: "{}",
    opponents: [
      { pandaOpponentId: 401, pandaTeamId: 401, name: "Cloud9", acronym: "C9", imageUrl: null, side: 0, rawJson: "{}" },
      { pandaOpponentId: 402, pandaTeamId: 402, name: "Team Liquid", acronym: "TL", imageUrl: null, side: 1, rawJson: "{}" }
    ]
  },
  {
    pandaMatchId: 910005,
    slug: "demo-blg-vs-jdg",
    name: "Bilibili Gaming vs JD Gaming",
    leagueName: "LPL",
    serieName: "Spring",
    tournamentName: "Round 2",
    status: "canceled",
    scheduledAt: hours(-48),
    beginAt: null,
    endAt: null,
    originalScheduledAt: null,
    rescheduled: false,
    numberOfGames: 3,
    winnerPandaTeamId: null,
    winnerName: null,
    rawJson: "{}",
    opponents: [
      { pandaOpponentId: 501, pandaTeamId: 501, name: "Bilibili Gaming", acronym: "BLG", imageUrl: null, side: 0, rawJson: "{}" },
      { pandaOpponentId: 502, pandaTeamId: 502, name: "JD Gaming", acronym: "JDG", imageUrl: null, side: 1, rawJson: "{}" }
    ]
  }
];
