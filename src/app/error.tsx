"use client";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <div className="panel rounded-sm p-8">
        <div className="rule mx-auto mb-4 w-12" />
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">Something went wrong</h1>
        <p className="mt-3 text-sm text-muted">{error.message || "The dashboard could not be loaded."}</p>
        <button onClick={reset} className="focus-ring mt-6 rounded-sm bg-accent px-4 py-2 text-sm font-bold uppercase tracking-wide text-ink transition hover:brightness-110">
          Try again
        </button>
      </div>
    </main>
  );
}
