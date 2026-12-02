import { getTranslations } from "next-intl/server";
import { CourseGridSkeleton, Skeleton, SkeletonText } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("page")}</span>

      <section className="border-b border-line">
        <div className="page py-20 sm:py-28">
          <div className="max-w-3xl">
            <Skeleton className="h-2.5 w-24" />
            <Skeleton className="mt-6 h-12 w-full max-w-2xl sm:h-16" />
            <Skeleton className="mt-3 h-12 w-4/5 max-w-xl sm:h-16" />
            <SkeletonText lines={2} className="mt-7 max-w-xl" />

            <div className="mt-9 flex flex-wrap gap-3">
              <Skeleton className="h-12 w-40 rounded-lg" />
              <Skeleton className="h-12 w-36 rounded-lg" />
            </div>

            <div className="mt-12 flex flex-wrap gap-x-10 gap-y-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-2.5 w-16" />
                  <Skeleton className="h-5 w-10" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page py-16 sm:py-20">
        <Skeleton className="h-2.5 w-24" />
        <Skeleton className="mt-4 h-8 w-80 max-w-full" />
        <div className="mt-8">
          <CourseGridSkeleton />
        </div>
      </section>
    </div>
  );
}
