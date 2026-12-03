import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  Clock,
  Download,
  FileText,
  Lock,
  Play,
} from "@/components/icons";
import { Paragraphs } from "@/components/paragraphs";
import { SubmitButton } from "@/components/submit-button";
import { YouTubeEmbed } from "@/components/youtube-embed";
import { toggleLessonComplete } from "@/lib/actions/learn";
import { requireUser } from "@/lib/auth";
import {
  getCompletedLessonIds,
  getCourseBySlug,
  getEnrollmentRequest,
  getFileById,
  isEnrolled,
} from "@/lib/data";
import { formatBytes, formatDuration, formatPrice } from "@/lib/format";
import { localized } from "@/i18n/content";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const [course, t, locale] = await Promise.all([
    getCourseBySlug(slug),
    getTranslations("lesson"),
    getLocale(),
  ]);
  const lesson = course?.sections
    .flatMap((section) => section.lessons)
    .find((item) => item.id === lessonId);
  if (!course || !lesson) return { title: t("notFound") };
  return {
    title: `${localized(locale, lesson.title, lesson.titleBn)} — ${localized(locale, course.title, course.titleBn)}`,
  };
}

export default async function LessonPage({ params }: PageProps) {
  const { slug, lessonId } = await params;
  const user = await requireUser(`/learn/${slug}/${lessonId}`);

  const [course, t, tc, locale] = await Promise.all([
    getCourseBySlug(slug, { includeUnpublished: user.role === "admin" }),
    getTranslations("lesson"),
    getTranslations("common"),
    getLocale(),
  ]);
  if (!course) notFound();

  const sections = course.sections.map((section, sectionIndex) => ({
    ...section,
    sectionIndex,
    lessons: section.lessons.map((lesson, lessonIndex) => ({
      ...lesson,
      sectionIndex,
      lessonIndex,
      sectionTitle: section.title,
      sectionTitleBn: section.titleBn,
    })),
  }));
  const flat = sections.flatMap((section) => section.lessons);
  const currentIndex = flat.findIndex((item) => item.id === lessonId);
  if (currentIndex < 0) notFound();
  const lesson = flat[currentIndex];

  const [enrolled, completed] = await Promise.all([
    user.role === "admin" ? Promise.resolve(true) : isEnrolled(user.id, course.id),
    getCompletedLessonIds(user.id, course.id),
  ]);
  const enrollmentRequest = await getEnrollmentRequest(user.id, course.id);
  const pending = Boolean(enrollmentRequest && enrollmentRequest.status === "pending");
  const accessible = enrolled || lesson.isFree;

  const previous = currentIndex > 0 ? flat[currentIndex - 1] : null;
  const next = currentIndex < flat.length - 1 ? flat[currentIndex + 1] : null;
  const file = lesson.fileId ? await getFileById(lesson.fileId) : null;
  const doneCount = flat.filter((item) => completed.has(item.id)).length;
  const percent = flat.length > 0 ? Math.round((doneCount / flat.length) * 100) : 0;

  const courseTitle = localized(locale, course.title, course.titleBn);
  const lessonTitle = localized(locale, lesson.title, lesson.titleBn);
  const lessonDescription = localized(locale, lesson.description, lesson.descriptionBn);
  const sectionTitle = localized(locale, lesson.sectionTitle, lesson.sectionTitleBn);

  const breadcrumbs = (
    <nav className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
      <Link href="/learn" className="transition-colors hover:text-accent">
        {tc("myCourses")}
      </Link>
      <span className="text-line-strong">/</span>
      <Link href={`/learn/${course.slug}`} className="transition-colors hover:text-accent">
        {courseTitle}
      </Link>
      <span className="text-line-strong">/</span>
      <span className="truncate text-muted">{lessonTitle}</span>
    </nav>
  );

  if (!accessible) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        {breadcrumbs}
        <div className="card mt-6 p-8 text-center sm:p-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-accent/30 bg-accent/[0.07] text-accent">
            <Lock width={19} height={19} />
          </span>
          <h1 className="display mt-5 text-[28px] text-ink">{lessonTitle}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">{t("locked")}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {pending ? (
              <div className="notice notice-accent text-left">
                <Clock width={16} height={16} className="mt-0.5 shrink-0" />
                {t("pending")}
              </div>
            ) : (
              <>
                <Link
                  href={`/contact?course=${encodeURIComponent(course.slug)}&enroll=1`}
                  className="btn btn-primary"
                >
                  {t("purchaseWithPrice", { price: formatPrice(course.priceCents, locale) })}
                  <ArrowRight width={15} height={15} />
                </Link>
                <Link href={`/courses/${course.slug}`} className="btn btn-outline">
                  {tc("seeTheCourse")}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 py-7 sm:px-6 sm:py-9">
      {breadcrumbs}

      <div className="mt-5 grid gap-7 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-9">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">{sectionTitle}</span>
            {lesson.isFree ? <span className="chip chip-accent">{t("freePreview")}</span> : null}
            {completed.has(lesson.id) ? (
              <span className="chip chip-success">
                <Check width={12} height={12} />
                {t("completed")}
              </span>
            ) : null}
            {lesson.durationMinutes > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-faint">
                <Clock width={14} height={14} />
                {formatDuration(lesson.durationMinutes, locale)}
              </span>
            ) : null}
          </div>

          <h1 className="display mt-4 text-[clamp(1.75rem,3.4vw,2.4rem)] text-ink">
            {lessonTitle}
          </h1>

          {lesson.youtubeId ? (
            <div className="mt-6 overflow-hidden rounded-2xl border border-line/80 shadow-[0_34px_70px_-46px_rgba(0,0,0,0.95)]">
              <YouTubeEmbed id={lesson.youtubeId} title={lessonTitle} />
            </div>
          ) : file ? (
            <div className="card mt-6 flex flex-wrap items-center gap-4 p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-accent/30 bg-accent/[0.07] text-accent">
                <FileText width={18} height={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                <p className="text-xs text-faint">{formatBytes(file.size, locale)}</p>
              </div>
              <a href={`/api/files/${file.id}`} className="btn btn-outline btn-sm shrink-0">
                <Download width={14} height={14} />
                {tc("download")}
              </a>
            </div>
          ) : (
            <div className="card mt-6 p-6 text-sm text-muted">{t("noMedia")}</div>
          )}

          {lesson.youtubeId && file ? (
            <a
              href={`/api/files/${file.id}`}
              className="mt-3 inline-flex items-center gap-2 text-xs text-accent transition-colors hover:text-accent-soft"
            >
              <Download width={13} height={13} />
              {file.name} · {formatBytes(file.size, locale)}
            </a>
          ) : null}

          {lessonDescription ? (
            <section className="mt-8">
              <h2 className="text-sm font-medium text-ink">{t("notes")}</h2>
              <div className="mt-3">
                <Paragraphs text={lessonDescription} />
              </div>
            </section>
          ) : null}

          {course.resources.length > 0 ? (
            <section className="mt-9">
              <h2 className="text-sm font-medium text-ink">{t("files")}</h2>
              <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-[#0d0b09]">
                {course.resources.map((resource) => (
                  <li
                    key={resource.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-3"
                  >
                    <FileText width={15} height={15} className="shrink-0 text-faint" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-ink">{resource.title}</p>
                      <p className="truncate text-xs text-faint">
                        {resource.name} · {formatBytes(resource.size, locale)}
                      </p>
                    </div>
                    <a
                      href={`/api/files/${resource.fileId}`}
                      className="btn btn-outline btn-sm shrink-0"
                    >
                      <Download width={14} height={14} />
                      {tc("download")}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {!enrolled && !pending ? (
            <div className="relative mt-9 overflow-hidden rounded-xl border border-accent/25 bg-[#14110c] p-5">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-accent/15 blur-[70px]"
              />
              <div className="relative flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink">{t("enjoy")}</p>
                  <p className="mt-1 text-xs text-muted">
                    {t("enjoyBody", { count: flat.length - flat.filter((item) => item.isFree).length })}
                  </p>
                </div>
                <Link
                  href={`/contact?course=${encodeURIComponent(course.slug)}`}
                  className="btn btn-primary btn-sm shrink-0"
                >
                  {tc("purchase")}
                  <ArrowRight width={14} height={14} />
                </Link>
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            {previous ? (
              <Link href={`/learn/${course.slug}/${previous.id}`} className="btn btn-ghost btn-sm">
                <ArrowLeft width={15} height={15} />
                {t("previous")}
              </Link>
            ) : (
              <Link href="/learn" className="btn btn-ghost btn-sm">
                <ArrowLeft width={15} height={15} />
                {tc("myCourses")}
              </Link>
            )}

            <form action={toggleLessonComplete}>
              <input type="hidden" name="lessonId" value={lesson.id} />
              <input type="hidden" name="courseSlug" value={course.slug} />
              <input
                type="hidden"
                name="lessonUrl"
                value={`/learn/${course.slug}/${lesson.id}`}
              />
              <SubmitButton
                className={`btn btn-sm ${
                  completed.has(lesson.id) ? "btn-outline" : "btn-primary"
                }`}
                pendingLabel={completed.has(lesson.id) ? t("undoing") : t("markingComplete")}
              >
                {completed.has(lesson.id) ? (
                  <>
                    <CheckCircle width={14} height={14} />
                    {t("doneUndo")}
                  </>
                ) : (
                  <>
                    <Check width={14} height={14} />
                    {t("markComplete")}
                  </>
                )}
              </SubmitButton>
            </form>
          </div>

          <div className="mt-4 flex justify-end">
            {next ? (
              <Link href={`/learn/${course.slug}/${next.id}`} className="btn btn-outline btn-sm">
                {t("next")}
                <ArrowRight width={15} height={15} />
              </Link>
            ) : (
              <Link href="/learn" className="btn btn-outline btn-sm">
                {t("allCourses")}
                <ArrowRight width={15} height={15} />
              </Link>
            )}
          </div>
        </div>

        <aside className="min-w-0">
          <div className="card overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            <div className="border-b border-line p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                {t("progress")}
              </p>
              <h2 className="mt-2 text-sm font-medium leading-snug text-ink">{courseTitle}</h2>
              <div className="mt-3 flex items-center justify-between text-[11px] text-faint">
                <span>{t("progressCount", { done: doneCount, total: flat.length })}</span>
                <span className="font-semibold text-accent">{percent}%</span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#b8872c] to-[var(--color-accent-soft)] shadow-[0_0_10px_rgba(212,160,60,0.45)] transition-[width]"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <Link
                href="/learn"
                className="mt-3 inline-block text-xs text-accent transition-colors hover:text-accent-soft"
              >
                {t("backToMyCourses")}
              </Link>
            </div>

            {sections.map((section) => (
              <div key={section.id}>
                <p className="px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  {String(section.sectionIndex + 1).padStart(2, "0")} ·{" "}
                  {localized(locale, section.title, section.titleBn)}
                </p>
                <ul>
                  {section.lessons.map((item) => {
                    const active = item.id === lesson.id;
                    const locked = !enrolled && !item.isFree;
                    return (
                      <li key={item.id}>
                        <Link
                          href={`/learn/${course.slug}/${item.id}`}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-start gap-2.5 border-l-2 px-5 py-2.5 text-xs transition-colors ${
                            active
                              ? "border-accent bg-accent/[0.07] text-ink"
                              : "border-transparent text-muted hover:bg-white/[0.03] hover:text-ink"
                          }`}
                        >
                          <span className="mt-0.5 shrink-0">
                            {completed.has(item.id) ? (
                              <CheckCircle width={14} height={14} className="text-accent" />
                            ) : locked ? (
                              <Lock width={14} height={14} className="text-faint" />
                            ) : (
                              <Play width={13} height={13} className="text-faint" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate leading-snug">
                              {localized(locale, item.title, item.titleBn)}
                            </span>
                            {item.durationMinutes > 0 ? (
                              <span className="mt-0.5 block text-[10px] text-faint">
                                {tc("minutes", { count: item.durationMinutes })}
                              </span>
                            ) : null}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
