export type LockableMatch = {
  status: string;
  scheduledAt?: Date | string | null;
  beginAt?: Date | string | null;
  opponents?: unknown[];
};

function toDate(value: Date | string | null | undefined) {
  if (!value) return null;
  return typeof value === "string" ? new Date(value) : value;
}

export function getPredictionLockTime(match: LockableMatch) {
  if (match.status !== "not_started") return new Date(0);
  return toDate(match.scheduledAt) ?? toDate(match.beginAt);
}

export function canPredict(match: LockableMatch, now = new Date()): boolean {
  if (match.status !== "not_started") return false;
  if (match.opponents && match.opponents.length !== 2) return false;
  const lockTime = getPredictionLockTime(match);
  if (!lockTime) return true;
  return now < lockTime;
}

export function getPredictionLockReason(match: LockableMatch, now = new Date()): string | null {
  if (match.opponents && match.opponents.length !== 2) {
    return "Predictions require exactly two confirmed teams.";
  }
  if (match.status === "running") return "Match is live. Picks are locked.";
  if (match.status === "finished") return "Match is finished. Picks are locked.";
  if (match.status === "canceled") return "Match was canceled. Picks are void.";
  if (match.status === "postponed") return "Match is postponed. Picks are paused.";
  if (match.status !== "not_started") return "Picks are locked for this match status.";

  const lockTime = getPredictionLockTime(match);
  if (lockTime && now >= lockTime) return "Scheduled start time has passed. Picks are locked.";
  return null;
}
