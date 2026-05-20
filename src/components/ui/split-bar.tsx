import { cn } from "@/lib/utils";

type Side = { label: string; value: number; tone?: "accent" | "win" | "muted" };

const toneClass: Record<NonNullable<Side["tone"]>, string> = {
  accent: "bg-accent",
  win: "bg-win",
  muted: "bg-void"
};

export function SplitBar({ left, right, className }: { left: Side; right: Side; className?: string }) {
  const total = left.value + right.value;
  const leftPct = total > 0 ? Math.round((left.value / total) * 100) : 50;
  const rightPct = 100 - leftPct;

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1.5 flex items-end justify-between text-xs font-semibold uppercase tracking-wide">
        <span className="text-white">
          {left.label} <span className="tnum text-muted">{total > 0 ? `${leftPct}%` : "—"}</span>
        </span>
        <span className="text-white">
          <span className="tnum text-muted">{total > 0 ? `${rightPct}%` : "—"}</span> {right.label}
        </span>
      </div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-sm bg-surfaceRaised">
        <div
          className={cn("h-full transition-all", toneClass[left.tone ?? "accent"])}
          style={{ width: `${total > 0 ? leftPct : 50}%` }}
        />
        <div className="w-px shrink-0 bg-ink" />
        <div
          className={cn("h-full transition-all", toneClass[right.tone ?? "muted"])}
          style={{ width: `${total > 0 ? rightPct : 50}%` }}
        />
      </div>
    </div>
  );
}

export function MeterBar({ value, className, tone = "accent" }: { value: number; className?: string; tone?: NonNullable<Side["tone"]> }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-sm bg-surfaceRaised", className)}>
      <div className={cn("h-full transition-all", toneClass[tone])} style={{ width: `${clamped}%` }} />
    </div>
  );
}
