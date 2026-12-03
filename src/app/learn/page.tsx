import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, BookOpen, GraduationCap, Sparkles } from "@/components/icons";
import { CourseCover } from "@/components/course-cover";
import { requireUser } from "@/lib/auth";
import { getAllCourses, getCompletedCounts, getEnrolledCourses, getStudentEnrollmentRequests } from "@/lib/data";
import { formatDate, formatNumber, levelKey } from "@/lib/format";
import { localized } from "@/i18n/content";

export const dynamic = "force-dynamic";

export default async function LearnHomePage() {
  const user = await requireUser("/learn");
  const isAdmin = user.role === "admin";

  const [courses, completed, pending, t, tc, levels, locale] = await Promise.all([
    isAdmin ? getAllCourses() : getEnrolledCourses(user.id),
    getCompletedCounts(user.id),
    isAdmin ? Promise.resolve([]) : getStudentEnrollmentRequests(user.id),
    getTranslations("learn"),
    getTranslations("common"),
    getTranslations("levels"),
    getLocale(),
  ]);

  const firstName = user.name.trim().split(/\s+/)[0] || "";

  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">{t("eyebrow")}</span>
          <h1 className="display mt-3 text-[clamp(1.9rem,3.4vw,2.6rem)] text-ink">
            {firstName ? t("welcome", { name: firstName }) : t("welcomeAnon")}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {courses.length === 0 ? t("subtitleEmpty") : t("subtitle")}
          </p>
        </div>
        <Link href="/courses" className="btn btn-outline btn-sm">
          {t("browseCatalogue")}
          <ArrowRight width={14} height={14} />
        </Link>
      </div>

      {isAdmin ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/25 bg-accent/[0.05] px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-muted">
            <Sparkles width={16} height={16} className="shrink-0 text-accent" />
            {t("adminNote")}
          </p>
          <Link href="/admin" className="btn btn-ghost btn-sm shrink-0">
            {tc("adminPanel")}
          </Link>
        </div>
      ) : null}

      {pending.length > 0 ? (
        <section className="mt-10">
          <h2 className="display text-[23px] text-ink">{t("pendingTitle")}</h2>
          <p className="mt-1.5 text-sm text-muted">{t("pendingBody")}</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {pending.map((request) => (
              <Link
                key={request.id}
                href={`/learn/${request.courseSlug}`}
                className="card group flex flex-col p-5"
              >
                <span className="chip chip-accent self-start">{t("pendingBadge")}</span>
                <h3 className="mt-3.5 text-[15px] font-medium leading-snug text-ink">
                  {request.courseTitle}
                </h3>
                <p className="mt-1 text-xs text-faint">
                  {t("pendingCourse")} · {formatDate(request.createdAt)}
                </p>
                <span className="btn btn-outline btn-sm mt-4 w-full">
                  {t("browseCatalogue")}
                  <ArrowRight width={14} height={14} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {courses.length === 0 ? (
        <div className="card mt-10 p-12 text-center">
          <GraduationCap width={26} height={26} className="mx-auto text-accent/60" />
          <h2 className="mt-4 text-base font-medium text-ink">{t("emptyTitle")}</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
            {t("emptyBody")}
          </p>
          <Link href="/courses" className="btn btn-primary btn-sm mt-5">
            <BookOpen width={15} height={15} />
            {t("seeCourses")}
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => {
            const total = course.lessonCount;
            const done = Math.min(completed.get(course.id) ?? 0, total);
            const percent = total > 0 ? Math.round((done / total) * 100) : 0;
            const title = localized(locale, course.title, course.titleBn);
            const subtitle = localized(locale, course.subtitle, course.subtitleBn);

            return (
              <Link
                key={course.id}
                href={`/learn/${course.slug}`}
                className="card group flex flex-col overflow-hidden"
              >
                <div className="overflow-hidden border-b border-line/70">
                  <CourseCover
                    slug={course.slug}
                    title={title}
                    coverFileId={course.coverFileId}
                    className="aspect-[16/9] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                      {levels(levelKey(course.level))}
                    </span>
                    {!course.published ? <span className="chip">{tc("draft")}</span> : null}
                  </div>

                  <h2 className="mt-2 line-clamp-2 text-[15px] font-medium leading-snug text-ink transition-colors group-hover:text-accent">
                    {title}
                  </h2>
                  {subtitle ? (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {subtitle}
                    </p>
                  ) : null}

                  <div className="mt-auto pt-5">
                    <div className="flex items-center justify-between text-[11px] text-faint">
                      <span>{t("progress", { done, total })}</span>
                      <span className="font-semibold text-accent">
                        {formatNumber(percent, locale)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#b8872c] to-[var(--color-accent-soft)] shadow-[0_0_10px_rgba(212,160,60,0.45)] transition-[width]"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <span className="btn btn-outline btn-sm mt-4 w-full">
                      {done > 0 ? tc("continue") : tc("startCourse")}
                      <ArrowRight width={14} height={14} />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
