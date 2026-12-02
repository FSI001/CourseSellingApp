import { getTranslations } from "next-intl/server";
import { Skeleton, SkeletonText } from "@/components/skeletons";

export default async function Loading() {
  const t = await getTranslations("loading");
  return (
    <div className="page py-14 sm:py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("page")}</span>

      <div className="max-w-2xl">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="mt-4 h-10 w-full max-w-lg" />
        <SkeletonText lines={3} className="mt-6" />
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="card p-6">
            <Skeleton className="h-5 w-5" />
            <Skeleton className="mt-4 h-7 w-16" />
            <Skeleton className="mt-3 h-2.5 w-24" />
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <section key={index}>
            <Skeleton className="h-6 w-64 max-w-full" />
            <div className="mt-5 space-y-5">
              {Array.from({ length: 3 }, (_, item) => (
                <div key={item} className="flex gap-3">
                  <Skeleton className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3 w-40" />
                    <SkeletonText lines={2} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
