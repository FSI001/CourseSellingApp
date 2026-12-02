import { getTranslations } from "next-intl/server";
import { Skeleton, SkeletonText } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div className="page py-10 sm:py-14" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("course")}</span>

      <div className="flex items-center gap-2">
        <Skeleton className="h-3 w-10" />
        <Skeleton className="h-3 w-2" />
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-3 w-2" />
        <Skeleton className="h-3 w-28" />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-10 w-4/5 max-w-2xl" />
          <SkeletonText lines={2} className="mt-4 max-w-2xl" />

          <div className="mt-5 flex flex-wrap gap-5">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-4 w-24" />
            ))}
          </div>

          <div className="mt-10 space-y-4">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="card p-5">
                <div className="flex items-center justify-between gap-4">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <div className="mt-4 space-y-3">
                  {Array.from({ length: 2 }, (_, item) => (
                    <div key={item} className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />
                      <Skeleton className="h-3 w-full max-w-sm" />
                      <Skeleton className="ml-auto h-4 w-12" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside>
          <div className="card overflow-hidden">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <div className="p-6">
              <Skeleton className="h-2.5 w-20" />
              <Skeleton className="mt-3 h-8 w-32" />
              <SkeletonText lines={2} className="mt-4" />
              <Skeleton className="mt-6 h-11 w-full rounded-lg" />
              <Skeleton className="mt-2 h-10 w-full rounded-lg" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
