import { getTranslations } from "next-intl/server";
import { Skeleton, SkeletonText } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div className="page py-10 sm:py-14" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("preview")}</span>

      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-2" />
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-3 w-2" />
        <Skeleton className="h-3 w-20" />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-4 w-14" />
          </div>
          <Skeleton className="mt-4 h-9 w-4/5 max-w-2xl" />
          <Skeleton className="mt-6 aspect-video w-full rounded-xl" />
          <SkeletonText lines={4} className="mt-8 max-w-2xl" />
          <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
            <Skeleton className="h-9 w-32 rounded-lg" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>

        <aside>
          <div className="card p-6">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="mt-3 h-5 w-4/5" />
            <SkeletonText lines={2} className="mt-3" />
            <Skeleton className="mt-5 h-8 w-24" />
            <Skeleton className="mt-4 h-11 w-full rounded-lg" />
            <Skeleton className="mt-2 h-10 w-full rounded-lg" />
          </div>
        </aside>
      </div>
    </div>
  );
}
