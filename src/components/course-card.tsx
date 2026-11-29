import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "@/components/icons";
import { CourseCover } from "@/components/course-cover";
import { formatDuration, formatPrice, levelLabel } from "@/lib/format";
import type { CourseCard as CourseCardType } from "@/lib/data";

export function CourseCard({ course }: { course: CourseCardType }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group card flex flex-col overflow-hidden transition-colors hover:border-line-strong"
    >
      <div className="relative aspect-video overflow-hidden border-b border-line">
        <CourseCover
          slug={course.slug}
          title={course.title}
          coverFileId={course.coverFileId}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 chip">{levelLabel(course.level)}</span>
        {course.featured ? (
          <span className="absolute right-3 top-3 chip chip-accent">Featured</span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold tracking-tight text-ink">{course.title}</h3>
        {course.subtitle ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{course.subtitle}</p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="flex items-center gap-3 text-xs text-faint">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen width={14} height={14} />
              {course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock width={14} height={14} />
              {formatDuration(course.durationMinutes)}
            </span>
          </div>
          <span className="text-sm font-semibold text-ink">{formatPrice(course.priceCents)}</span>
        </div>
      </div>
    </Link>
  );
}

export function CourseRow({ course }: { course: CourseCardType }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex items-center gap-4 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-line-strong"
    >
      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-line">
        <CourseCover
          slug={course.slug}
          title={course.title}
          coverFileId={course.coverFileId}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{course.title}</p>
        <p className="mt-0.5 text-xs text-faint">
          {course.lessonCount} lessons · {formatDuration(course.durationMinutes)}
        </p>
      </div>
      <ArrowRight className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
    </Link>
  );
}
