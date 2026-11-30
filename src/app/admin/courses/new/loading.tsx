import { CourseFormSkeleton, Skeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading new course form…</span>

      <Skeleton className="h-8 w-24 rounded-lg" />
      <div className="mt-4">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="mt-2 h-3 w-full max-w-md" />
      </div>

      <div className="card mt-6 p-6">
        <CourseFormSkeleton />
      </div>
    </div>
  );
}
