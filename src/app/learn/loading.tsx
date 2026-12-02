import { getTranslations } from "next-intl/server";
import { CourseGridSkeleton, Skeleton } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div
      className="mx-auto w-full max-w-[1500px] px-4 py-10 sm:px-6 sm:py-12"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">{t("learn")}</span>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="mt-3 h-8 w-64 max-w-full" />
          <Skeleton className="mt-2 h-3 w-80 max-w-full" />
        </div>
        <Skeleton className="h-9 w-40 rounded-lg" />
      </div>

      <div className="mt-7">
        <CourseGridSkeleton count={6} />
      </div>
    </div>
  );
}
