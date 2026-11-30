import { Skeleton, SkeletonText } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading messages…</span>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Skeleton className="h-7 w-32" />
          <Skeleton className="mt-2 h-3 w-40" />
        </div>
        <Skeleton className="h-9 w-32 rounded-lg" />
      </div>

      <div className="mt-6 space-y-3">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="mt-2 h-3 w-52 max-w-full" />
              </div>
              <Skeleton className="h-3 w-28" />
            </div>
            <SkeletonText lines={2} className="mt-4 max-w-2xl" />
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
              <Skeleton className="h-8 w-20 rounded-lg" />
              <Skeleton className="h-8 w-24 rounded-lg" />
              <Skeleton className="ml-auto h-8 w-8 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
