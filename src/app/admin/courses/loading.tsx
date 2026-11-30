import { Skeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading courses…</span>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Skeleton className="h-7 w-32" />
          <Skeleton className="mt-2 h-3 w-40" />
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="border-b border-line px-5 py-3">
          <div className="grid grid-cols-[1fr_auto_auto] gap-4 sm:grid-cols-[1fr_80px_100px_100px_180px]">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className={`h-2.5 ${index === 0 ? "w-20" : "w-16"}`} />
            ))}
          </div>
        </div>
        <div className="divide-y divide-line">
          {Array.from({ length: 5 }, (_, row) => (
            <div key={row} className="px-5 py-4">
              <div className="flex items-center gap-4">
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-48 max-w-full" />
                  <Skeleton className="h-2.5 w-32" />
                </div>
                <Skeleton className="hidden h-3 w-10 sm:block" />
                <Skeleton className="hidden h-3 w-16 md:block" />
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-8 w-36 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
