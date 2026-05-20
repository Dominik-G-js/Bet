"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";

type Opponent = {
  pandaOpponentId: number;
  name: string;
  acronym?: string | null;
};

type Prediction = {
  id: string;
  selectedPandaOpponentId: number;
  selectedTeamName: string;
  status: string;
} | null;

export function PredictionPanel({
  matchId,
  opponents,
  userPrediction,
  lockedReason,
  canPredict,
  lockTime
}: {
  matchId: string;
  opponents: Opponent[];
  userPrediction: Prediction;
  lockedReason: string | null;
  canPredict: boolean;
  lockTime?: Date | string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(userPrediction?.selectedPandaOpponentId ?? null);

  useEffect(() => {
    setSelectedId(userPrediction?.selectedPandaOpponentId ?? null);
  }, [userPrediction?.selectedPandaOpponentId]);

  useEffect(() => {
    if (!message || message === "Saving pick...") return;
    const timeout = window.setTimeout(() => setMessage(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [message]);

  function save(selectedPandaOpponentId: number) {
    const previousSelectedId = selectedId;
    const selected = opponents.find((opponent) => opponent.pandaOpponentId === selectedPandaOpponentId);
    const selectedLabel = selected?.acronym?.trim() || selected?.name || "team";

    setSelectedId(selectedPandaOpponentId);
    setMessage("Saving pick...");

    startTransition(async () => {
      const response = await fetch("/api/predictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId, selectedPandaOpponentId })
      });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) {
        setSelectedId(previousSelectedId);
        setMessage(payload.message ?? "Prediction could not be saved.");
        return;
      }
      const lockCopy = lockTime ? ` You can change it until ${formatDateTime(lockTime)}.` : "";
      setMessage(userPrediction ? `Pick changed: ${selectedLabel}.${lockCopy}` : `Pick saved: ${selectedLabel}.${lockCopy}`);
      router.refresh();
    });
  }

  if (opponents.length !== 2) {
    return <p className="rounded-sm border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">No opponents available for predictions.</p>;
  }

  if (!canPredict) {
    return (
      <div className="rounded-sm border border-line bg-surfaceRaised px-3 py-2 text-xs text-muted">
        <div className="flex items-center gap-2 font-semibold uppercase tracking-wide text-white">
          <Lock size={14} aria-hidden="true" />
          {lockedReason ?? "Match already locked."}
        </div>
        {userPrediction ? <p className="mt-1 text-muted">Your pick: {userPrediction.selectedTeamName}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {opponents.map((opponent) => {
          const selected = selectedId === opponent.pandaOpponentId;
          const shortName = opponent.acronym?.trim() || opponent.name;
          return (
            <button
              key={opponent.pandaOpponentId}
              type="button"
              disabled={isPending}
              onClick={() => save(opponent.pandaOpponentId)}
              title={selected ? `My pick: ${opponent.name}` : `Pick ${opponent.name}`}
              className={cn(
                "focus-ring flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-sm border px-2.5 py-2 text-left transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70",
                selected
                  ? "border-accent bg-accent text-ink"
                  : "border-line bg-surfaceRaised text-white hover:border-accent"
              )}
              aria-pressed={selected}
            >
              {selected ? <CheckCircle2 className="shrink-0" size={15} aria-hidden="true" /> : null}
              <span className="min-w-0">
                <span className={cn("block text-[10px] font-bold uppercase leading-none tracking-widest", selected ? "text-ink/70" : "text-muted")}>
                  {selected ? "My pick" : "Pick"}
                </span>
                <span className="mt-1 block truncate font-display text-xs font-semibold uppercase leading-none tracking-wide">
                  {shortName}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {userPrediction ? <p className="text-xs font-semibold text-accent">Picked: {userPrediction.selectedTeamName}</p> : null}
      {lockTime ? <p className="tnum text-xs text-muted">Change allowed until {formatDateTime(lockTime)}.</p> : null}
      {message ? <p className="text-xs font-semibold text-accent">{message}</p> : null}
      {message && message !== "Saving pick..." ? (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50 max-w-xs rounded-sm border border-accent bg-surface px-4 py-3 text-sm font-bold text-accent">
          {message}
        </div>
      ) : null}
    </div>
  );
}
