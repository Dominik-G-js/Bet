"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Target, Trophy, X } from "lucide-react";

export function OnboardingModal({ displayName, shouldShow }: { displayName: string; shouldShow: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(displayName.startsWith("Rift Rookie") ? "" : displayName);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!shouldShow) return;
    if (window.localStorage.getItem("rift-picks-onboarding-dismissed") === "true") return;
    setOpen(true);
  }, [shouldShow]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();

    function getFocusable() {
      if (!dialogRef.current) return [] as HTMLElement[];
      return Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        window.localStorage.setItem("rift-picks-onboarding-dismissed", "true");
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = getFocusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  function dismiss() {
    window.localStorage.setItem("rift-picks-onboarding-dismissed", "true");
    setOpen(false);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: name })
      });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) {
        setMessage(payload.message ?? "Nickname could not be saved.");
        return;
      }
      window.localStorage.setItem("rift-picks-onboarding-dismissed", "true");
      setOpen(false);
      router.refresh();
    });
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div ref={dialogRef} className="panel w-full max-w-lg rounded-sm">
        <div className="rule" />
        <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="onboarding-title" className="font-display text-2xl font-bold uppercase tracking-wide">Set up your predictor</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Choose a nickname before you start making community picks.</p>
          </div>
          <button type="button" onClick={dismiss} className="focus-ring rounded-sm border border-line bg-surfaceRaised p-2 text-muted hover:text-white" aria-label="Close onboarding">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-sm border border-line bg-surfaceRaised p-4">
            <Target className="text-accent" size={20} aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold uppercase tracking-wide">Pick before lock</p>
            <p className="mt-1 text-xs leading-5 text-muted">Predictions lock at scheduled match start.</p>
          </div>
          <div className="rounded-sm border border-line bg-surfaceRaised p-4">
            <Trophy className="text-accent" size={20} aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold uppercase tracking-wide">Score points</p>
            <p className="mt-1 text-xs leading-5 text-muted">Correct picks earn 3 leaderboard points.</p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-5">
          <label htmlFor="onboardingName" className="font-display text-sm font-semibold uppercase tracking-wide">Nickname</label>
          <input
            id="onboardingName"
            ref={inputRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={2}
            maxLength={28}
            placeholder="e.g. Baron Caller"
            className="focus-ring mt-2 w-full rounded-sm border border-line bg-surfaceRaised px-3 py-3 text-sm text-white"
          />
          {message ? <p className="mt-2 text-xs font-semibold text-loss">{message}</p> : null}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button disabled={isPending} className="focus-ring rounded-sm bg-accent px-4 py-3 text-sm font-bold uppercase tracking-wide text-ink transition hover:brightness-110 disabled:opacity-60">
              Save and start
            </button>
            <button type="button" onClick={dismiss} className="focus-ring rounded-sm border border-line bg-surfaceRaised px-4 py-3 text-sm font-bold uppercase tracking-wide text-white hover:border-accent">
              Later
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}
