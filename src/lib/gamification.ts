export type RankTier = {
  title: string;
  minPoints: number;
  nextTitle: string | null;
  nextAt: number | null;
};

const tiers = [
  { title: "Rookie", minPoints: 0 },
  { title: "Analyst", minPoints: 12 },
  { title: "Shotcaller", minPoints: 30 },
  { title: "Strategist", minPoints: 60 },
  { title: "Rift Master", minPoints: 100 },
  { title: "Challenger", minPoints: 200 }
] as const;

export function getRankTier(points: number): RankTier {
  const current = [...tiers].reverse().find((tier) => points >= tier.minPoints) ?? tiers[0];
  const next = tiers.find((tier) => tier.minPoints > points) ?? null;
  return {
    title: current.title,
    minPoints: current.minPoints,
    nextTitle: next?.title ?? null,
    nextAt: next?.minPoints ?? null
  };
}

export function getEarnedBadges(stats: {
  total: number;
  correct: number;
  wrong: number;
  currentStreak: number;
  points: number;
  accuracy: number;
}) {
  const resolved = stats.correct + stats.wrong;
  const badges: string[] = [];
  if (stats.total > 0) badges.push("First pick");
  if (stats.currentStreak >= 3) badges.push("3 streak");
  if (stats.currentStreak >= 5) badges.push("5 streak");
  if (stats.correct >= 5) badges.push("Sharp analyst");
  if (stats.correct >= 20) badges.push("Marksman");
  if (resolved >= 10 && stats.accuracy >= 70) badges.push("Sharpshooter");
  if (stats.points >= 30) badges.push("Shotcaller");
  if (stats.points >= 100) badges.push("Century");
  return badges;
}
