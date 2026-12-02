import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft, ArrowRight, Clock, Download, FileText, Play, Unlock } from "@/components/icons";
import { Paragraphs } from "@/components/paragraphs";
import { YouTubeEmbed } from "@/components/youtube-embed";
import { getSession } from "@/lib/auth";
import { getCourseBySlug, getEnrollmentRequest, getFileById, isEnrolled } from "@/lib/data";
import { formatBytes, formatDuration, formatPrice } from "@/lib/format";
import { localized } from "@/i18n/content";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const [user, t, locale] = await Promise.all([
    getSession(),
    getTranslations("preview"),
    getLocale(),
  ]);
  const course = await getCourseBySlug(slug, { includeUnpublished: user?.role === "admin" });
  const lesson = course?.sections.flatMap((section) => section.lessons).find((item) => item.id === lessonId);
  if (!course || !lesson) return { title: t("notFound") };
  return {
    title: t("metaTitle", { lesson: localized(locale, lesson.title, lesson.titleBn) }),
    description: localized(locale, course.subtitle, course.subtitleBn) || undefined,
  };
}

export default async function PreviewLessonPage({ params }: PageProps) {
  const { slug, lessonId } = await params;
  const [user, t, tc, locale] = await Promise.all([
    getSession(),
    getTranslations("preview"),
    getTranslations("common"),
    getLocale(),
  ]);
  const course = await getCourseBySlug(slug, { includeUnpublished: user?.role === "admin" });
  if (!course) notFound();

  const enrolled = user?.role === "admin" ? true : Boolean(user && (await isEnrolled(user.id, course.id)));
  const enrollmentRequest = user ? await getEnrollmentRequest(user.id, course.id) : null;
  const pending = Boolean(enrollmentRequest && enrollmentRequest.status === "pending");

  const lesson = course.sections.flatMap((section) => section.lessons).find((item) => item.id === lessonId);
  if (!lesson || !lesson.isFree) notFound();

  const file = lesson.fileId ? await getFileById(lesson.fileId) : null;
  const totalLessons = course.sections.reduce((sum, section) => sum + section.lessons.length, 0);
  const freeLessons = course.sections.flatMap((section) => section.lessons).filter((item) => item.isFree);

  const courseTitle = localized(locale, course.title, course.titleBn);
  const lessonTitle = localized(locale, lesson.title, lesson.titleBn);

  return (
    <div className="page py-10 sm:py-14">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-faint">
        <Link href="/courses" className="transition-colors hover:text-ink">
          {tc("courses")}
        </Link>
        <span>/</span>
        <Link href={`/courses/${course.slug}`} className="transition-colors hover:text-ink">
          {courseTitle}
        </Link>
        <span>/</span>
        <span className="truncate text-muted">{lessonTitle}</span>
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-accent">
              <Unlock width={12} height={12} />
              {t("freePreview")}
            </span>
            {lesson.durationMinutes > 0 ? (
              <span className="text-xs text-faint">
                {formatDuration(lesson.durationMinutes, locale)}
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{lessonTitle}</h1>

          {lesson.youtubeId ? (
            <div className="mt-6">
              <YouTubeEmbed id={lesson.youtubeId} title={lessonTitle} />
            </div>
          ) : file ? (
            <div className="mt-6 card flex items-center gap-4 p-5">
              <FileText width={20} height={20} className="text-accent" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-faint">{formatBytes(file.size, locale)}</p>
              </div>
              <a href={`/api/files/${file.id}`} className="btn btn-outline btn-sm">
                <Download width={14} height={14} />
                {tc("download")}
              </a>
            </div>
          ) : (
            <div className="mt-6 card p-6 text-sm text-muted">{t("noMedia")}</div>
          )}

          {lesson.description ? (
            <div className="mt-8">
              <Paragraphs text={lesson.description} />
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <Link href={`/courses/${course.slug}`} className="btn btn-ghost btn-sm">
              <ArrowLeft width={15} height={15} />
              {tc("backToCourse")}
            </Link>
            <span className="text-xs text-faint">
              {t("previewOf", {
                current: freeLessons.findIndex((item) => item.id === lesson.id) + 1,
                total: freeLessons.length,
              })}
            </span>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">
              {t("fullCourse")}
            </p>
            <h2 className="mt-2 text-base font-semibold">{courseTitle}</h2>
            <p className="mt-2 text-sm text-muted">
              {tc("lessonCount", { count: totalLessons })} ·{" "}
              {formatDuration(course.durationMinutes, locale)}
            </p>
            <p className="mt-5 text-2xl font-semibold">
              {formatPrice(course.priceCents, locale)}
            </p>
            {enrolled ? (
              <>
                <Link href={`/learn/${course.slug}`} className="btn btn-primary mt-4 w-full">
                  {tc("continueLearning")}
                  <ArrowRight width={15} height={15} />
                </Link>
                <Link href={`/courses/${course.slug}`} className="btn btn-ghost mt-2 w-full">
                  <Play width={14} height={14} />
                  {t("seeCurriculum")}
                </Link>
              </>
            ) : pending ? (
              <>
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-900/60 bg-amber-950/30 p-4 text-sm text-amber-200">
                  <Clock width={16} height={16} className="mt-0.5 shrink-0" />
                  <p>{t("pendingBody")}</p>
                </div>
                <Link href="/learn" className="btn btn-outline mt-4 w-full">
                  {t("viewMyCourses")}
                </Link>
              </>
            ) : user ? (
              <>
                <Link
                  href={`/contact?course=${encodeURIComponent(course.slug)}&enroll=1`}
                  className="btn btn-primary mt-4 w-full"
                >
                  {t("requestEnrollment")}
                  <ArrowRight width={15} height={15} />
                </Link>
                <Link href={`/courses/${course.slug}`} className="btn btn-ghost mt-2 w-full">
                  <Play width={14} height={14} />
                  {t("seeCurriculum")}
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={`/signup?next=${encodeURIComponent(
                    `/contact?course=${encodeURIComponent(course.slug)}&enroll=1`,
                  )}`}
                  className="btn btn-primary mt-4 w-full"
                >
                  {t("createAccountToEnroll")}
                  <ArrowRight width={15} height={15} />
                </Link>
                <Link href={`/courses/${course.slug}`} className="btn btn-ghost mt-2 w-full">
                  <Play width={14} height={14} />
                  {t("seeCurriculum")}
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
