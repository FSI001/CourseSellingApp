import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Lock,
} from "@/components/icons";
import { CourseCover } from "@/components/course-cover";
import { requireUser } from "@/lib/auth";
import { getCourseBySlug, getEnrollmentRequest, isEnrolled } from "@/lib/data";
import { formatDuration, formatPrice, levelKey } from "@/lib/format";
import { localized } from "@/i18n/content";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export default async function LearnCoursePage({ params }: PageProps) {
  const { slug } = await params;
  const user = await requireUser(`/learn/${slug}`);
  const [course, t, tc, levels, locale] = await Promise.all([
    getCourseBySlug(slug, { includeUnpublished: user.role === "admin" }),
    getTranslations("learnCourse"),
    getTranslations("common"),
    getTranslations("levels"),
    getLocale(),
  ]);

  if (!course) notFound();

  const enrolled = user.role === "admin" || (await isEnrolled(user.id, course.id));
  const enrollmentRequest = await getEnrollmentRequest(user.id, course.id);
  const pending = Boolean(enrollmentRequest && enrollmentRequest.status === "pending");
  const lessons = course.sections.flatMap((section) =>
    section.lessons.map((lesson) => ({ ...lesson, sectionTitle: section.title })),
  );

  const firstAccessible = lessons.find((lesson) => enrolled || lesson.isFree);
  if (firstAccessible) redirect(`/learn/${course.slug}/${firstAccessible.id}`);

  const totalMinutes = lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0);
  const title = localized(locale, course.title, course.titleBn);
  const subtitle = localized(locale, course.subtitle, course.subtitleBn);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-14 sm:px-6 sm:py-20">
      <Link href="/learn" className="btn btn-ghost btn-sm -ml-2">
        <ArrowLeft width={15} height={15} />
        {t("back")}
      </Link>

      <div className="card mt-5 overflow-hidden">
        <CourseCover
          slug={course.slug}
          title={title}
          coverFileId={course.coverFileId}
          className="aspect-[16/9] w-full object-cover"
        />

        <div className="p-6">
          <span className="chip">{levels(levelKey(course.level))}</span>
          <h1 className="mt-3 text-xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {subtitle || t("noSubtitle")}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-faint">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen width={14} height={14} />
              {tc("lessonCount", { count: lessons.length })}
            </span>
            <span>{formatDuration(totalMinutes || course.durationMinutes, locale)}</span>
          </div>

          {lessons.length === 0 ? (
            <p className="mt-6 rounded-lg border border-line bg-bg px-4 py-3 text-sm text-muted">
              {t("lessonsEmpty")}
            </p>
          ) : (
            <>
              {pending ? (
                <div className="mt-6 flex items-start gap-2 rounded-lg border border-amber-900/60 bg-amber-950/30 p-4 text-sm text-amber-200">
                  <Clock width={16} height={16} className="mt-0.5 shrink-0" />
                  {t("pending")}
                </div>
              ) : (
                <>
                  <p className="mt-6 flex items-start gap-2 rounded-lg border border-line bg-bg px-4 py-3 text-sm text-muted">
                    <Lock width={16} height={16} className="mt-0.5 shrink-0 text-faint" />
                    {t("locked")}
                  </p>

                  <div className="mt-5 flex items-baseline justify-between">
                    <p className="text-2xl font-semibold">{formatPrice(course.priceCents, locale)}</p>
                    <Link href={`/courses/${course.slug}`} className="text-xs text-accent hover:underline">
                      {t("seeInside")}
                    </Link>
                  </div>

                  <Link
                    href={`/contact?course=${encodeURIComponent(course.slug)}&enroll=1`}
                    className="btn btn-primary mt-4 w-full"
                  >
                    {tc("purchase")}
                    <ArrowRight width={15} height={15} />
                  </Link>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
