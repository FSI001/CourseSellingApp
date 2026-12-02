import { getTranslations } from "next-intl/server";
import { FieldSkeleton, Skeleton, SkeletonText } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div
      className="page flex min-h-[70vh] items-center justify-center py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">{t("login")}</span>

      <div className="w-full max-w-sm">
        <div className="card p-7">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <Skeleton className="mt-5 h-6 w-24" />
          <SkeletonText lines={2} className="mt-3" />

          <div className="mt-6 space-y-4">
            <FieldSkeleton />
            <FieldSkeleton />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <SkeletonText lines={2} />
          </div>
        </div>
      </div>
    </div>
  );
}
