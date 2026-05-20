"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function NicknameForm({ displayName }: { displayName: string }) {
  const router = useRouter();
  const [value, setValue] = useState(displayName);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: value })
      });
      const payload = (await response.json()) as { message?: string };
      setMessage(payload.message ?? (response.ok ? "Nickname saved." : "Nickname could not be saved."));
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="panel rounded-sm p-5">
      <label htmlFor="displayName" className="font-display text-sm font-semibold uppercase tracking-wide">Nickname</label>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          id="displayName"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="focus-ring min-w-0 flex-1 rounded-sm border border-line bg-surfaceRaised px-3 py-2 text-sm text-white"
          maxLength={28}
        />
        <button disabled={isPending} className="focus-ring rounded-sm bg-accent px-4 py-2 text-sm font-bold uppercase tracking-wide text-ink transition hover:brightness-110 disabled:opacity-60">
          Save
        </button>
      </div>
      {message ? <p className="mt-3 text-xs text-accent">{message}</p> : null}
    </form>
  );
}
