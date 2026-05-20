"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { RefreshCcw } from "lucide-react";

export function DevSync() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  if (process.env.NODE_ENV !== "development") return null;

  function run(path: string, label: string) {
    startTransition(async () => {
      const response = await fetch(path, { method: "POST" });
      const payload = (await response.json()) as { message?: string };
      setMessage(payload.message ?? `${label} complete.`);
      router.refresh();
    });
  }

  return (
    <div className="panel rounded-sm p-5">
      <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted">Development tools</h2>
      <div className="mt-4 grid gap-2">
        <button disabled={isPending} onClick={() => run("/api/sync/matches", "Sync")} className="focus-ring inline-flex items-center justify-center gap-2 rounded-sm bg-accent px-3 py-2 text-sm font-bold uppercase tracking-wide text-ink transition hover:brightness-110 disabled:opacity-60">
          <RefreshCcw size={15} aria-hidden="true" />
          Sync matches
        </button>
        <button disabled={isPending} onClick={() => run("/api/sync/resolve", "Resolve")} className="focus-ring rounded-sm border border-line bg-surfaceRaised px-3 py-2 text-sm font-bold uppercase tracking-wide hover:border-accent disabled:opacity-60">
          Resolve results
        </button>
      </div>
      {message ? <p className="mt-3 text-xs text-accent">{message}</p> : null}
    </div>
  );
}
