export function SkeletonRows() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((item) => (
        <div key={item} className="panel h-36 animate-pulse rounded-sm" />
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
      <div className="panel h-64 animate-pulse rounded-sm" />
      <div className="panel h-64 animate-pulse rounded-sm" />
    </div>
  );
}

export function SidebarSkeleton() {
  return (
    <div className="space-y-5">
      {[0, 1, 2].map((item) => (
        <div key={item} className="panel h-48 animate-pulse rounded-sm" />
      ))}
    </div>
  );
}
