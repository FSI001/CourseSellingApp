import { CourseFormSkeleton, Skeleton, SkeletonText } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading course editor…</span>

      <Skeleton className="h-8 w-24 rounded-lg" />

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <Skeleton className="mt-3 h-8 w-2/3 max-w-md" />
          <Skeleton className="mt-2 h-3 w-40" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-20 rounded-lg" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="card px-4 py-3.5">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="mt-3 h-4 w-14" />
            <Skeleton className="mt-2 h-2.5 w-16" />
          </div>
        ))}
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="mt-2 h-3 w-64 max-w-full" />
          </div>
          <Skeleton className="h-8 w-36 rounded-lg" />
        </div>
        <div className="card mt-5 p-6">
          <CourseFormSkeleton />
        </div>
      </section>

      <section className="mt-12">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="mt-2 h-3 w-72 max-w-full" />
        <div className="card mt-5 p-6">
          <SkeletonText lines={3} />
          <Skeleton className="mt-5 h-10 w-32 rounded-lg" />
        </div>
      </section>

      <section className="mt-12 border-t border-line pt-6">
        <Skeleton className="h-3 w-20" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-5 py-4">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-2.5 w-64 max-w-full" />
          </div>
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
      </section>
    </div>
  );
}
