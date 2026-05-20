import Link from "next/link";
import { Inbox } from "lucide-react";

export function EmptyState({
  title,
  message,
  action
}: {
  title: string;
  message: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="panel rounded-sm px-6 py-12 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-sm border border-line bg-surfaceRaised">
        <Inbox className="text-muted" size={22} aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-lg font-semibold uppercase tracking-wide text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{message}</p>
      {action ? (
        <Link
          href={action.href}
          className="focus-ring mt-5 inline-block rounded-sm bg-accent px-4 py-2 text-sm font-bold uppercase tracking-wide text-ink transition hover:brightness-110"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
