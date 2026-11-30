import { FieldSkeleton, Skeleton, SkeletonText } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading students…</span>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Skeleton className="h-7 w-28" />
          <Skeleton className="mt-2 h-3 w-48" />
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="mt-2 h-3 w-64 max-w-full" />
                </div>
                <div className="flex gap-1">
                  <Skeleton className="h-8 w-20 rounded-lg" />
                  <Skeleton className="h-8 w-8 rounded-lg" />
                </div>
              </div>

              <div className="mt-4 border-t border-line pt-3">
                <Skeleton className="h-2.5 w-28" />
                <div className="mt-3 flex flex-wrap gap-2">
                  <Skeleton className="h-6 w-28 rounded-full" />
                  <Skeleton className="h-6 w-36 rounded-full" />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Skeleton className="h-8 w-52 max-w-full rounded-lg" />
                  <Skeleton className="h-8 w-20 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <Skeleton className="h-4 w-32" />
            <SkeletonText lines={2} className="mt-2" />
            <div className="mt-4 space-y-3">
              <FieldSkeleton />
              <FieldSkeleton />
              <FieldSkeleton />
              <FieldSkeleton />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          </div>

          <div className="card p-5">
            <Skeleton className="h-4 w-20" />
            <div className="mt-3 space-y-3">
              {Array.from({ length: 2 }, (_, index) => (
                <div key={index} className="space-y-1.5">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-2.5 w-40 max-w-full" />
                </div>
              ))}
            </div>
            <Skeleton className="mt-4 h-3 w-44" />
          </div>
        </aside>
      </div>
    </div>
  );
}
