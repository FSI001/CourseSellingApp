import { getTranslations } from "next-intl/server";
import { Skeleton, SkeletonText } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div
      className="mx-auto w-full max-w-xl px-4 py-14 sm:px-6 sm:py-20"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">{t("course")}</span>

      <Skeleton className="h-8 w-28 rounded-lg" />

      <div className="card mt-5 overflow-hidden">
        <Skeleton className="aspect-[16/9] w-full rounded-none" />
        <div className="p-6">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="mt-3 h-6 w-4/5" />
          <SkeletonText lines={2} className="mt-3" />
          <div className="mt-5 flex gap-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="mt-6 h-12 w-full rounded-lg" />
          <Skeleton className="mt-3 h-10 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
