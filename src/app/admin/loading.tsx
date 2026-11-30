import { Skeleton, SkeletonText } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading dashboard…</span>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Skeleton className="h-7 w-40" />
          <Skeleton className="mt-2 h-3 w-64 max-w-full" />
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="card p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-4" />
              <Skeleton className="h-3 w-3" />
            </div>
            <Skeleton className="mt-4 h-7 w-12" />
            <Skeleton className="mt-2 h-3 w-24" />
            <Skeleton className="mt-1.5 h-2.5 w-20" />
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, panel) => (
          <section key={panel} className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="divide-y divide-line">
              {Array.from({ length: 4 }, (_, row) => (
                <div key={row} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-2.5 w-16" />
                  </div>
                  <SkeletonText lines={1} className="mt-2 max-w-sm" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
