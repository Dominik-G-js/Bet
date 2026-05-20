import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  not_started: "border-accent/40 bg-accent/15 text-accent",
  running: "border-loss/50 bg-loss/15 text-loss",
  finished: "border-win/40 bg-win/15 text-win",
  canceled: "border-line bg-surfaceRaised text-muted",
  postponed: "border-amber-400/40 bg-amber-400/15 text-amber-300",
  locked: "border-line bg-surfaceRaised text-white",
  resolved: "border-win/40 bg-win/15 text-win",
  demo: "border-amber-400/40 bg-amber-400/15 text-amber-300"
};

export function Badge({ children, tone, className }: { children: React.ReactNode; tone?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-sm border px-2 py-1 text-xs font-bold uppercase tracking-wide",
        tone ? tones[tone] ?? "border-line bg-surfaceRaised text-muted" : "border-line bg-surfaceRaised text-muted",
        className
      )}
    >
      {children}
    </span>
  );
}
