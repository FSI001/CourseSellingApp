import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle,
  Clock,
  Download,
  FileText,
  Layers,
  Lock,
  Play,
  Unlock,
} from "@/components/icons";
import { CourseCover } from "@/components/course-cover";
import { Paragraphs } from "@/components/paragraphs";
import { getSession } from "@/lib/auth";
import { getCourseBySlug, getEnrollmentRequest, isEnrolled } from "@/lib/data";
import { formatBytes, formatDuration, formatPrice, levelKey } from "@/lib/format";
import { localized, localizedList } from "@/i18n/content";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [user, t, locale] = await Promise.all([
    getSession(),
    getTranslations("course"),
    getLocale(),
  ]);
  const course = await getCourseBySlug(slug, { includeUnpublished: user?.role === "admin" });
  if (!course) return { title: t("notFound") };
  return {
    title: localized(locale, course.title, course.titleBn),
    description: localized(locale, course.subtitle, course.subtitleBn) || undefined,
  };
}

export default async function CoursePage({ params }: PageProps) {
  const { slug } = await params;
  const [user, t, tc, levels, locale] = await Promise.all([
    getSession(),
    getTranslations("course"),
    getTranslations("common"),
    getTranslations("levels"),
    getLocale(),
  ]);
  const course = await getCourseBySlug(slug, { includeUnpublished: user?.role === "admin" });

  if (!course) notFound();

  const enrolled = user
    ? user.role === "admin" || (await isEnrolled(user.id, course.id))
    : false;
  const enrollmentRequest = user ? await getEnrollmentRequest(user.id, course.id) : null;
  const pending = Boolean(enrollmentRequest && enrollmentRequest.status === "pending");

  const title = localized(locale, course.title, course.titleBn);
  const subtitle = localized(locale, course.subtitle, course.subtitleBn);
  const description = localized(locale, course.description, course.descriptionBn);
  const highlights = localizedList(locale, course.highlights, course.highlightsBn);

  const totalLessons = course.sections.reduce((sum, section) => sum + section.lessons.length, 0);
  const totalMinutes = course.sections.reduce(
    (sum, section) => sum + section.lessons.reduce((inner, lesson) => inner + lesson.durationMinutes, 0),
    0,
  );
  const freeLessons = course.sections.reduce(
    (sum, section) => sum + section.lessons.filter((lesson) => lesson.isFree).length,
    0,
  );
  const minutes = totalMinutes || course.durationMinutes;
  const duration = formatDuration(minutes, locale);

  const features = [
    t("features.lessonsOfVideo", { count: totalLessons, duration }),
    t("features.downloadables", { count: course.resources.length }),
    t("features.lifetime"),
    t("features.questions"),
  ];

  return (
    <div className="page py-12 sm:py-16">
      <nav className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
        <Link href="/" className="transition-colors hover:text-accent">
          {tc("home")}
        </Link>
        <span className="text-line-strong">/</span>
        <Link href="/courses" className="transition-colors hover:text-accent">
          {tc("courses")}
        </Link>
        <span className="text-line-strong">/</span>
        <span className="truncate text-muted">{title}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">{levels(levelKey(course.level))}</span>
            {freeLessons > 0 ? (
              <span className="chip chip-accent">
                {tc("freeLessonCount", { count: freeLessons })}
              </span>
            ) : null}
            {!course.published ? <span className="chip">{tc("draft")}</span> : null}
          </div>

          <h1 className="display mt-5 text-[clamp(2.3rem,5vw,3.5rem)] text-ink">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{subtitle}</p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-faint">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen width={15} height={15} />
              {tc("lessonCount", { count: totalLessons })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers width={15} height={15} />
              {tc("sectionCount", { count: course.sections.length })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock width={15} height={15} />
              {duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Download width={15} height={15} />
              {tc("fileCount", { count: course.resources.length })}
            </span>
          </div>

          <div className="mt-9 overflow-hidden rounded-2xl border border-line/80 shadow-[0_34px_70px_-46px_rgba(0,0,0,0.95)]">
            <div className="aspect-video">
              <CourseCover
                slug={course.slug}
                title={title}
                coverFileId={course.coverFileId}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {description ? (
            <section className="mt-12">
              <h2 className="display text-[26px] text-ink">{t("aboutCourse")}</h2>
              <div className="mt-4">
                <Paragraphs text={description} />
              </div>
            </section>
          ) : null}

          {highlights.length > 0 ? (
            <section className="mt-12">
              <h2 className="display text-[26px] text-ink">{t("whatLearn")}</h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-muted">
                    <Check width={16} height={16} className="mt-0.5 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="mt-12">
            <div className="flex items-end justify-between gap-4">
              <h2 className="display text-[26px] text-ink">{t("curriculum")}</h2>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                {t("curriculumMeta", { count: totalLessons, duration })}
              </p>
            </div>

            <div className="mt-4 space-y-3">
              {course.sections.length === 0 ? (
                <p className="card p-6 text-sm text-muted">{t("curriculumEmpty")}</p>
              ) : null}

              {course.sections.map((section, index) => (
                <details
                  key={section.id}
                  open={index === 0}
                  className="group card overflow-hidden [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02]">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="font-mono text-[10px] tracking-[0.12em] text-accent/70">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate text-sm font-medium text-ink">
                        {localized(locale, section.title, section.titleBn)}
                      </span>
                    </div>
                    <span className="flex shrink-0 items-center gap-3 text-xs text-faint">
                      {tc("lessonCount", { count: section.lessons.length })}
                      <ArrowRight
                        width={15}
                        height={15}
                        className="transition-transform duration-200 group-open:rotate-90"
                      />
                    </span>
                  </summary>

                  <ul className="border-t border-line">
                    {section.lessons.map((lesson) => {
                      const canView = lesson.isFree || enrolled;
                      const href = lesson.isFree
                        ? `/courses/${course.slug}/preview/${lesson.id}`
                        : `/learn/${course.slug}/${lesson.id}`;

                      const inner = (
                        <>
                          <span className="mt-0.5 text-faint">
                            {canView ? (
                              <Play width={14} height={14} />
                            ) : (
                              <Lock width={14} height={14} />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm text-ink">
                              {localized(locale, lesson.title, lesson.titleBn)}
                            </span>
                            {lesson.description ? (
                              <span className="mt-0.5 block line-clamp-1 text-xs text-faint">
                                {lesson.description}
                              </span>
                            ) : null}
                          </span>
                          <span className="flex shrink-0 items-center gap-2 text-xs text-faint">
                            {lesson.isFree ? (
                              <span className="chip chip-accent">{tc("free")}</span>
                            ) : null}
                            {lesson.durationMinutes > 0 ? (
                              <span>{tc("minutes", { count: lesson.durationMinutes })}</span>
                            ) : null}
                          </span>
                        </>
                      );

                      return (
                        <li key={lesson.id} className="border-b border-line last:border-b-0">
                          {canView ? (
                            <Link
                              href={href}
                              className="flex items-start gap-3 px-5 py-3 transition-colors hover:bg-white/[0.025]"
                            >
                              {inner}
                            </Link>
                          ) : (
                            <div className="flex items-start gap-3 px-5 py-3 opacity-70">{inner}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-12">
            <h2 className="display text-[26px] text-ink">{t("courseFiles")}</h2>
            <p className="mt-1 text-sm text-muted">{t("courseFilesBody")}</p>

            <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-[#0d0b09]">
              {course.resources.length === 0 ? (
                <li className="px-5 py-4 text-sm text-faint">{t("noFiles")}</li>
              ) : null}

              {course.resources.map((resource) => (
                <li key={resource.id} className="flex items-center gap-3 px-5 py-3.5">
                  <FileText width={16} height={16} className="shrink-0 text-faint" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink">{resource.title}</p>
                    <p className="text-xs text-faint">
                      {resource.name} · {formatBytes(resource.size, locale)}
                    </p>
                  </div>
                  {enrolled ? (
                    <a
                      href={`/api/files/${resource.fileId}`}
                      className="btn btn-outline btn-sm shrink-0"
                    >
                      <Download width={14} height={14} />
                      {tc("download")}
                    </a>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-faint">
                      <Lock width={13} height={13} />
                      {t("withTheCourse")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card relative overflow-hidden p-6">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-accent/10 blur-[70px]"
            />
            <div className="relative flex items-baseline justify-between gap-3">
              <p className="display text-[34px] leading-none text-ink">
                {formatPrice(course.priceCents, locale)}
              </p>
              {course.priceCents > 0 ? (
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  {t("onePayment")}
                </span>
              ) : null}
            </div>

            {enrolled ? (
              <>
                <Link href={`/learn/${course.slug}`} className="btn btn-primary mt-6 w-full">
                  {tc("continueLearning")}
                  <ArrowRight width={16} height={16} />
                </Link>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
                  <CheckCircle width={14} height={14} className="text-accent" />
                  {t("haveAccess")}
                </p>
              </>
            ) : pending ? (
              <>
                <div className="notice notice-accent mt-6">
                  <Clock width={16} height={16} className="mt-0.5 shrink-0" />
                  <p>{t("pendingBody")}</p>
                </div>
                <Link href="/learn" className="btn btn-outline mt-6 w-full">
                  {t("viewMyCourses")}
                </Link>
              </>
            ) : user ? (
              <>
                <Link
                  href={`/contact?course=${encodeURIComponent(course.slug)}&enroll=1`}
                  className="btn btn-primary mt-6 w-full"
                >
                  {t("requestEnrollment")}
                  <ArrowRight width={16} height={16} />
                </Link>
                <p className="mt-3 text-center text-xs leading-relaxed text-faint">
                  {t("accessNote")}
                </p>
              </>
            ) : (
              <>
                <Link
                  href={`/signup?next=${encodeURIComponent(
                    `/contact?course=${encodeURIComponent(course.slug)}&enroll=1`,
                  )}`}
                  className="btn btn-primary mt-6 w-full"
                >
                  {t("createAccountToEnroll")}
                  <ArrowRight width={16} height={16} />
                </Link>
                <p className="mt-3 text-center text-xs leading-relaxed text-faint">
                  {t("accessNote")}
                </p>
              </>
            )}

            <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm text-muted">
              {features.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check width={15} height={15} className="mt-0.5 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {!enrolled && user ? (
              <p className="mt-5 border-t border-line pt-4 text-xs text-faint">
                {t("signedInAs", { email: user.email })}{" "}
                <Link href="/learn" className="text-accent hover:underline">
                  {t("goToMyCourses")}
                </Link>
              </p>
            ) : null}

            {!user ? (
              <p className="mt-5 border-t border-line pt-4 text-xs text-faint">
                {t("alreadyBought")}{" "}
                <Link href="/login" className="text-accent hover:underline">
                  {tc("signIn")}
                </Link>
              </p>
            ) : null}
          </div>

          {freeLessons > 0 ? (
            <div className="mt-4 card p-5">
              <p className="flex items-center gap-2 text-sm font-medium text-ink">
                <Unlock width={15} height={15} className="text-accent" />
                {t("tryTitle")}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {t("tryBody", { count: freeLessons })}
              </p>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
