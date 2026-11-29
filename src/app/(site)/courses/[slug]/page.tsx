import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
import { getCourseBySlug, isEnrolled } from "@/lib/data";
import { formatBytes, formatDuration, formatPrice, levelLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const user = await getSession();
  const course = await getCourseBySlug(slug, { includeUnpublished: user?.role === "admin" });
  if (!course) return { title: "Course not found" };
  return {
    title: course.title,
    description: course.subtitle || undefined,
  };
}

export default async function CoursePage({ params }: PageProps) {
  const { slug } = await params;
  const user = await getSession();
  const course = await getCourseBySlug(slug, { includeUnpublished: user?.role === "admin" });

  if (!course) notFound();

  const enrolled = user
    ? user.role === "admin" || (await isEnrolled(user.id, course.id))
    : false;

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

  return (
    <div className="page py-10 sm:py-14">
      <nav className="flex items-center gap-2 text-xs text-faint">
        <Link href="/" className="transition-colors hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <Link href="/courses" className="transition-colors hover:text-ink">
          Courses
        </Link>
        <span>/</span>
        <span className="truncate text-muted">{course.title}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">{levelLabel(course.level)}</span>
            {freeLessons > 0 ? (
              <span className="chip chip-accent">
                {freeLessons} free {freeLessons === 1 ? "lesson" : "lessons"}
              </span>
            ) : null}
            {!course.published ? <span className="chip">Draft</span> : null}
          </div>

          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {course.title}
          </h1>
          {course.subtitle ? (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{course.subtitle}</p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-faint">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen width={15} height={15} />
              {totalLessons} {totalLessons === 1 ? "lesson" : "lessons"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers width={15} height={15} />
              {course.sections.length} {course.sections.length === 1 ? "section" : "sections"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock width={15} height={15} />
              {formatDuration(minutes)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Download width={15} height={15} />
              {course.resources.length} {course.resources.length === 1 ? "file" : "files"}
            </span>
          </div>

          <div className="mt-8 overflow-hidden rounded-xl border border-line">
            <div className="aspect-video">
              <CourseCover
                slug={course.slug}
                title={course.title}
                coverFileId={course.coverFileId}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {course.description ? (
            <section className="mt-10">
              <h2 className="text-lg font-semibold tracking-tight">About this course</h2>
              <div className="mt-4">
                <Paragraphs text={course.description} />
              </div>
            </section>
          ) : null}

          {course.highlights.length > 0 ? (
            <section className="mt-10">
              <h2 className="text-lg font-semibold tracking-tight">What you&apos;ll learn</h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {course.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-muted">
                    <Check width={16} height={16} className="mt-0.5 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-lg font-semibold tracking-tight">Curriculum</h2>
              <p className="text-xs text-faint">
                {totalLessons} lessons · {formatDuration(minutes)}
              </p>
            </div>

            <div className="mt-4 space-y-3">
              {course.sections.length === 0 ? (
                <p className="card p-6 text-sm text-muted">The curriculum is being written.</p>
              ) : null}

              {course.sections.map((section, index) => (
                <details
                  key={section.id}
                  open={index === 0}
                  className="group card overflow-hidden [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="text-xs font-semibold text-faint">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate text-sm font-semibold text-ink">{section.title}</span>
                    </div>
                    <span className="flex shrink-0 items-center gap-3 text-xs text-faint">
                      {section.lessons.length} lessons
                      <ArrowRight
                        width={15}
                        height={15}
                        className="transition-transform group-open:rotate-90"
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
                            <span className="block truncate text-sm text-ink">{lesson.title}</span>
                            {lesson.description ? (
                              <span className="mt-0.5 block line-clamp-1 text-xs text-faint">
                                {lesson.description}
                              </span>
                            ) : null}
                          </span>
                          <span className="flex shrink-0 items-center gap-2 text-xs text-faint">
                            {lesson.isFree ? <span className="chip chip-accent">Free</span> : null}
                            {lesson.durationMinutes > 0 ? (
                              <span>{lesson.durationMinutes} min</span>
                            ) : null}
                          </span>
                        </>
                      );

                      return (
                        <li key={lesson.id} className="border-b border-line last:border-b-0">
                          {canView ? (
                            <Link
                              href={href}
                              className="flex items-start gap-3 px-5 py-3 transition-colors hover:bg-surface-2"
                            >
                              {inner}
                            </Link>
                          ) : (
                            <div className="flex items-start gap-3 px-5 py-3">{inner}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-lg font-semibold tracking-tight">Course files</h2>
            <p className="mt-1 text-sm text-muted">
              PDFs, slides and templates that come with the course.
            </p>

            <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line">
              {course.resources.length === 0 ? (
                <li className="bg-surface px-5 py-4 text-sm text-faint">No files attached yet.</li>
              ) : null}

              {course.resources.map((resource) => (
                <li key={resource.id} className="flex items-center gap-3 bg-surface px-5 py-3.5">
                  <FileText width={16} height={16} className="shrink-0 text-faint" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink">{resource.title}</p>
                    <p className="text-xs text-faint">
                      {resource.name} · {formatBytes(resource.size)}
                    </p>
                  </div>
                  {enrolled ? (
                    <a
                      href={`/api/files/${resource.fileId}`}
                      className="btn btn-outline btn-sm shrink-0"
                    >
                      <Download width={14} height={14} />
                      Download
                    </a>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-faint">
                      <Lock width={13} height={13} />
                      With the course
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-3xl font-semibold tracking-tight">{formatPrice(course.priceCents)}</p>
              {course.priceCents > 0 ? (
                <span className="text-xs text-faint">one payment</span>
              ) : null}
            </div>

            {enrolled ? (
              <>
                <Link href={`/learn/${course.slug}`} className="btn btn-primary mt-6 w-full">
                  Continue learning
                  <ArrowRight width={16} height={16} />
                </Link>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
                  <CheckCircle width={14} height={14} className="text-accent" />
                  You have access to this course
                </p>
              </>
            ) : (
              <>
                <Link
                  href={`/contact?course=${encodeURIComponent(course.slug)}`}
                  className="btn btn-primary mt-6 w-full"
                >
                  Purchase course
                  <ArrowRight width={16} height={16} />
                </Link>
                <p className="mt-3 text-center text-xs leading-relaxed text-faint">
                  You&apos;ll be taken to the contact page. Payments are arranged personally, then
                  your account is created.
                </p>
              </>
            )}

            <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm text-muted">
              {[
                `${totalLessons} lessons, ${formatDuration(minutes)} of video`,
                `${course.resources.length} downloadable ${course.resources.length === 1 ? "file" : "files"}`,
                "Lifetime access and future updates",
                "Ask questions any time",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check width={15} height={15} className="mt-0.5 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {!enrolled && user ? (
              <p className="mt-5 border-t border-line pt-4 text-xs text-faint">
                Signed in as {user.email}.{" "}
                <Link href="/learn" className="text-accent hover:underline">
                  Go to my courses
                </Link>
              </p>
            ) : null}

            {!user ? (
              <p className="mt-5 border-t border-line pt-4 text-xs text-faint">
                Already bought this course?{" "}
                <Link href="/login" className="text-accent hover:underline">
                  Sign in
                </Link>
              </p>
            ) : null}
          </div>

          {freeLessons > 0 ? (
            <div className="mt-4 card p-5">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Unlock width={15} height={15} className="text-accent" />
                Try before you buy
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {freeLessons} {freeLessons === 1 ? "lesson is" : "lessons are"} open to everyone. No
                account needed.
              </p>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
