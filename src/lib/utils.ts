import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) return "TBD";
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

export function formatFullDateTime(value: Date | string | null | undefined) {
  if (!value) return "TBD";
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short"
  }).format(date);
}

export function percent(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export function runningPercentageSeries<T>(items: T[], isHit: (item: T) => boolean) {
  let hits = 0;
  return items.map((item, index) => {
    if (isHit(item)) hits += 1;
    return Math.round((hits / (index + 1)) * 100);
  });
}

export function formatDurationUntil(value: Date | string | null | undefined, now = new Date()) {
  if (!value) return "TBD";
  const date = typeof value === "string" ? new Date(value) : value;
  const diff = date.getTime() - now.getTime();
  if (diff <= 0) return "locked";
  const minutes = Math.ceil(diff / 60000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours < 24) return rest > 0 ? `${hours}h ${rest}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export function safeJson(value: unknown) {
  return JSON.stringify(value, null, 2);
}

export function sanitizeDisplayName(value: string) {
  const normalized = value.trim().replace(/\s+/g, " ");
  return normalized.slice(0, 28) || "Rift Rookie";
}
