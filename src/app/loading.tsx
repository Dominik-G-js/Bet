import { SkeletonRows } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="panel mb-8 h-72 animate-pulse rounded-sm" />
      <SkeletonRows />
    </main>
  );
}
