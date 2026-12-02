import { getTranslations } from "next-intl/server";
import { CourseGridSkeleton, Skeleton, SkeletonText } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div className="page py-14 sm:py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("courses")}</span>

      <div className="max-w-2xl">
        <Skeleton className="h-2.5 w-24" />
        <Skeleton className="mt-4 h-10 w-44" />
        <SkeletonText lines={2} className="mt-4" />
      </div>

      <div className="mt-8 flex flex-col gap-3 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-10 w-full rounded-lg sm:max-w-xs" />
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-6 w-20 rounded-full" />
          ))}
        </div>
      </div>

      <Skeleton className="mt-6 h-3 w-20" />
      <div className="mt-4">
        <CourseGridSkeleton count={6} />
      </div>
    </div>
  );
}
