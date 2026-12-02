import { getTranslations } from "next-intl/server";
import { FieldSkeleton, Skeleton, SkeletonText } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div className="page py-14 sm:py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("contact")}</span>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <div>
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="mt-4 h-10 w-4/5 max-w-lg" />
          <SkeletonText lines={2} className="mt-5 max-w-xl" />

          <div className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FieldSkeleton />
              <FieldSkeleton />
            </div>
            <FieldSkeleton />
            <FieldSkeleton textarea />
            <div className="flex flex-wrap items-center gap-4">
              <Skeleton className="h-10 w-40 rounded-lg" />
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="card p-6">
              <Skeleton className="h-5 w-5" />
              <Skeleton className="mt-4 h-4 w-32" />
              <SkeletonText lines={2} className="mt-3" />
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
