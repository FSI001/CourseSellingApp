import { FieldSkeleton, Skeleton, SkeletonText } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading settings…</span>

      <div>
        <Skeleton className="h-7 w-32" />
        <Skeleton className="mt-2 h-3 w-72 max-w-full" />
      </div>

      <div className="mt-6 space-y-6">
        {Array.from({ length: 3 }, (_, section) => (
          <section key={section} className="card p-6">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="mt-2 h-3 w-64 max-w-full" />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: section === 0 ? 4 : 2 }, (_, field) => (
                <div key={field} className={section === 0 && field === 3 ? "sm:col-span-2" : ""}>
                  <FieldSkeleton textarea={section === 0 && field === 3} />
                </div>
              ))}
            </div>
          </section>
        ))}

        <div className="flex justify-end">
          <Skeleton className="h-10 w-36 rounded-lg" />
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-2 h-3 w-64 max-w-full" />
          <div className="mt-4 space-y-3">
            <FieldSkeleton />
            <FieldSkeleton />
            <FieldSkeleton />
            <Skeleton className="h-9 w-36 rounded-lg" />
          </div>
        </section>

        <section className="card p-6">
          <Skeleton className="h-4 w-36" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index}>
                <Skeleton className="h-2.5 w-24" />
                <SkeletonText lines={1} className="mt-1.5" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
