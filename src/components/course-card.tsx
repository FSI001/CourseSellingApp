import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, BookOpen, Clock, Users } from "@/components/icons";
import { CourseCover } from "@/components/course-cover";
import { formatDuration, formatNumber, formatPrice, levelKey } from "@/lib/format";
import { localized } from "@/i18n/content";
import type { CourseCard as CourseCardType } from "@/lib/data";

export async function CourseCard({ course }: { course: CourseCardType }) {
  const [locale, t, levels] = await Promise.all([
    getLocale(),
    getTranslations("common"),
    getTranslations("levels"),
  ]);

  const title = localized(locale, course.title, course.titleBn);
  const subtitle = localized(locale, course.subtitle, course.subtitleBn);

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group card flex flex-col overflow-hidden transition-colors hover:border-line-strong"
    >
      <div className="relative aspect-video overflow-hidden border-b border-line">
        <CourseCover
          slug={course.slug}
          title={title}
          coverFileId={course.coverFileId}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 chip">{levels(levelKey(course.level))}</span>
        {course.featured ? (
          <span className="absolute right-3 top-3 chip chip-accent">{t("featured")}</span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold tracking-tight text-ink">{title}</h3>
        {subtitle ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{subtitle}</p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="flex items-center gap-3 text-xs text-faint">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen width={14} height={14} />
              {t("lessonCount", { count: course.lessonCount })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock width={14} height={14} />
              {formatDuration(course.durationMinutes, locale)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users width={14} height={14} />
              {formatNumber(course.enrollmentCount, locale)}
            </span>
          </div>
          <span className="text-sm font-semibold text-ink">
            {formatPrice(course.priceCents, locale)}
          </span>
        </div>
      </div>
    </Link>
  );
}

export async function CourseRow({ course }: { course: CourseCardType }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("common")]);
  const title = localized(locale, course.title, course.titleBn);

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex items-center gap-4 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-line-strong"
    >
      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-line">
        <CourseCover
          slug={course.slug}
          title={title}
          coverFileId={course.coverFileId}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{title}</p>
        <p className="mt-0.5 text-xs text-faint">
          {t("lessonCount", { count: course.lessonCount })} ·{" "}
          {formatDuration(course.durationMinutes, locale)}
        </p>
      </div>
      <ArrowRight className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
    </Link>
  );
}
