import Link from "next/link";
import { cn } from "@/lib/utils";

const tabs = [
  { key: "upcoming", label: "Upcoming" },
  { key: "live", label: "Live" },
  { key: "results", label: "Results" }
] as const;

export function MatchTabs({ active, counts }: { active: string; counts?: Record<string, number> }) {
  return (
    <div className="inline-grid grid-cols-3 overflow-hidden rounded-sm border border-line bg-surface">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={`/?tab=${tab.key}`}
          className={cn(
            "focus-ring border-r border-line px-6 py-3 text-center font-display text-sm font-semibold uppercase tracking-wide transition last:border-r-0",
            active === tab.key ? "bg-accent text-ink" : "text-muted hover:bg-surfaceRaised hover:text-white"
          )}
        >
          <span>{tab.label}</span>
          {counts ? <span className={cn("tnum ml-2 rounded-sm px-1.5 py-0.5 text-[10px]", active === tab.key ? "bg-ink/20 text-ink" : "bg-surfaceRaised text-muted")}>{counts[tab.key] ?? 0}</span> : null}
        </Link>
      ))}
    </div>
  );
}
