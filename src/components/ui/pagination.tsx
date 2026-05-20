import Link from "next/link";

const base = "rounded-sm border border-line px-4 py-2 text-sm font-bold uppercase tracking-wide";

function PageLink({ href, disabled, label }: { href: string; disabled: boolean; label: string }) {
  if (disabled) {
    return (
      <span aria-disabled="true" className={`${base} cursor-not-allowed opacity-40`}>
        {label}
      </span>
    );
  }
  return (
    <Link href={href} className={`focus-ring ${base} hover:border-accent`}>
      {label}
    </Link>
  );
}

export function Pagination({
  prevHref,
  nextHref,
  prevDisabled,
  nextDisabled,
  label
}: {
  prevHref: string;
  nextHref: string;
  prevDisabled: boolean;
  nextDisabled: boolean;
  label: string;
}) {
  return (
    <nav className="mt-5 flex items-center justify-between gap-3" aria-label="Pagination">
      <PageLink href={prevHref} disabled={prevDisabled} label="Previous" />
      <span className="tnum text-xs font-semibold uppercase tracking-widest text-muted">{label}</span>
      <PageLink href={nextHref} disabled={nextDisabled} label="Next" />
    </nav>
  );
}
