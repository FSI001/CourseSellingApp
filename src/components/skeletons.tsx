import type { HTMLAttributes } from "react";

export function Skeleton({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={`skeleton rounded-md ${className}`} {...props} />;
}

export function SkeletonText({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className={`h-3 ${index === lines - 1 ? "w-2/3" : "w-full"}`}
        />
      ))}
    </div>
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="aspect-[16/9] w-full rounded-none" />
      <div className="p-5">
        <Skeleton className="h-2.5 w-20" />
        <Skeleton className="mt-3 h-5 w-4/5" />
        <SkeletonText lines={2} className="mt-3" />
        <div className="mt-5 flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function CourseGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <CourseCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function FieldSkeleton({ textarea = false }: { textarea?: boolean }) {
  return (
    <div>
      <Skeleton className="h-2.5 w-20" />
      <Skeleton className={`mt-1.5 w-full rounded-xl ${textarea ? "h-24" : "h-[42px]"}`} />
    </div>
  );
}

export function CourseFormSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FieldSkeleton />
        </div>
        <div className="sm:col-span-2">
          <FieldSkeleton textarea />
        </div>
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />
        <div className="sm:col-span-2">
          <FieldSkeleton />
        </div>
        <div className="sm:col-span-2">
          <FieldSkeleton textarea />
        </div>
        <div className="sm:col-span-2">
          <FieldSkeleton />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-5 border-t border-line pt-5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="ml-auto h-10 w-36 rounded-lg" />
      </div>
    </div>
  );
}
