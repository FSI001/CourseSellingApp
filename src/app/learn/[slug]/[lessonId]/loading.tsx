import { getTranslations } from "next-intl/server";
import { Skeleton, SkeletonText } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div
      className="mx-auto w-full max-w-[1500px] px-4 py-7 sm:px-6 sm:py-9"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">{t("lesson")}</span>

      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-2" />
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-3 w-2" />
        <Skeleton className="h-3 w-20" />
      </div>

      <div className="mt-5 grid gap-7 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-9">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="mt-3 h-9 w-4/5 max-w-2xl" />
          <Skeleton className="mt-6 aspect-video w-full rounded-xl" />

          <div className="mt-8">
            <Skeleton className="h-4 w-28" />
            <SkeletonText lines={4} className="mt-3 max-w-2xl" />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <Skeleton className="h-9 w-24 rounded-lg" />
            <Skeleton className="h-9 w-36 rounded-lg" />
          </div>
          <div className="mt-4 flex justify-end">
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
        </div>

        <aside>
          <div className="card p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-2 w-full rounded-full" />
            <Skeleton className="mt-2 h-2.5 w-20" />
          </div>

          <div className="card mt-4 overflow-hidden">
            <div className="border-b border-line px-5 py-3.5">
              <Skeleton className="h-3 w-24" />
            </div>
            <div className="divide-y divide-line">
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="flex items-center gap-3 px-5 py-3">
                  <Skeleton className="h-4 w-4 shrink-0" />
                  <Skeleton className="h-3 flex-1" />
                  <Skeleton className="h-3 w-8" />
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
