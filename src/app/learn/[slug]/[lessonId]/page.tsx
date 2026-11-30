import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
  getFileById,
  isEnrolled,
} from "@/lib/data";
import { formatBytes, formatDuration, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const course = await getCourseBySlug(slug);
  const lesson = course?.sections
    .flatMap((section) => section.lessons)
    .find((item) => item.id === lessonId);
  if (!course || !lesson) return { title: "Lesson not found" };
  return { title: `${lesson.title} — ${course.title}` };
}

export default async function LessonPage({ params }: PageProps) {
  const { slug, lessonId } = await params;
  const user = await requireUser(`/learn/${slug}/${lessonId}`);

  const course = await getCourseBySlug(slug, { includeUnpublished: user.role === "admin" });
  if (!course) notFound();

  const sections = course.sections.map((section, sectionIndex) => ({
    ...section,
    sectionIndex,
    lessons: section.lessons.map((lesson, lessonIndex) => ({
      ...lesson,
      sectionIndex,
      lessonIndex,
      sectionTitle: section.title,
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
  const accessible = enrolled || lesson.isFree;

  const previous = currentIndex > 0 ? flat[currentIndex - 1] : null;
  const next = currentIndex < flat.length - 1 ? flat[currentIndex + 1] : null;
  const file = lesson.fileId ? await getFileById(lesson.fileId) : null;
  const doneCount = flat.filter((item) => completed.has(item.id)).length;
  const percent = flat.length > 0 ? Math.round((doneCount / flat.length) * 100) : 0;

  const breadcrumbs = (
    <nav className="flex flex-wrap items-center gap-2 text-xs text-faint">
      <Link href="/learn" className="transition-colors hover:text-ink">
        My courses
      </Link>
      <span>/</span>
      <Link href={`/learn/${course.slug}`} className="transition-colors hover:text-ink">
        {course.title}
      </Link>
      <span>/</span>
      <span className="truncate text-muted">{lesson.title}</span>
    </nav>
  );

  if (!accessible) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        {breadcrumbs}
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-lg border border-line bg-surface-2 text-faint">
            <Lock width={19} height={19} />
          </span>
          <h1 className="mt-5 text-xl font-semibold tracking-tight">{lesson.title}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            This lesson is part of the full course. Buy it once and every lesson and file unlocks.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/contact?course=${encodeURIComponent(course.slug)}`}
              className="btn btn-primary"
            >
              Purchase course · {formatPrice(course.priceCents)}
              <ArrowRight width={15} height={15} />
            </Link>
            <Link href={`/courses/${course.slug}`} className="btn btn-outline">
              See the course
            </Link>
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
            <span className="chip">{lesson.sectionTitle}</span>
            {lesson.isFree ? <span className="chip chip-accent">Free preview</span> : null}
            {completed.has(lesson.id) ? (
              <span className="chip border-emerald-900/60 text-emerald-300">
                <Check width={12} height={12} />
                Completed
              </span>
            ) : null}
            {lesson.durationMinutes > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-faint">
                <Clock width={14} height={14} />
                {formatDuration(lesson.durationMinutes)}
              </span>
            ) : null}
          </div>

          <h1 className="mt-3 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
            {lesson.title}
          </h1>

          {lesson.youtubeId ? (
            <div className="mt-6">
              <YouTubeEmbed id={lesson.youtubeId} title={lesson.title} />
            </div>
          ) : file ? (
            <div className="card mt-6 flex flex-wrap items-center gap-4 p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-accent">
                <FileText width={18} height={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-faint">{formatBytes(file.size)}</p>
              </div>
              <a href={`/api/files/${file.id}`} className="btn btn-outline btn-sm shrink-0">
                <Download width={14} height={14} />
                Download
              </a>
            </div>
          ) : (
            <div className="card mt-6 p-6 text-sm text-muted">
              This lesson has no video or file attached yet.
            </div>
          )}

          {lesson.youtubeId && file ? (
            <a
              href={`/api/files/${file.id}`}
              className="mt-3 inline-flex items-center gap-2 text-xs text-accent hover:underline"
            >
              <Download width={13} height={13} />
              {file.name} · {formatBytes(file.size)}
            </a>
          ) : null}

          {lesson.description ? (
            <section className="mt-8">
              <h2 className="text-sm font-semibold">Lesson notes</h2>
              <div className="mt-3">
                <Paragraphs text={lesson.description} />
              </div>
            </section>
          ) : null}

          {course.resources.length > 0 ? (
            <section className="mt-9">
              <h2 className="text-sm font-semibold">Files for this course</h2>
              <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line">
                {course.resources.map((resource) => (
                  <li
                    key={resource.id}
                    className="flex flex-wrap items-center gap-3 bg-surface px-4 py-3"
                  >
                    <FileText width={15} height={15} className="shrink-0 text-faint" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-ink">{resource.title}</p>
                      <p className="truncate text-xs text-faint">
                        {resource.name} · {formatBytes(resource.size)}
                      </p>
                    </div>
                    <a
                      href={`/api/files/${resource.fileId}`}
                      className="btn btn-outline btn-sm shrink-0"
                    >
                      <Download width={14} height={14} />
                      Download
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {!enrolled ? (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-accent/30 bg-accent/[0.06] p-5">
              <div>
                <p className="text-sm font-semibold">Enjoying the preview?</p>
                <p className="mt-1 text-xs text-muted">
                  Get the other {flat.length - flat.filter((item) => item.isFree).length} lessons
                  and every downloadable file.
                </p>
              </div>
              <Link
                href={`/contact?course=${encodeURIComponent(course.slug)}`}
                className="btn btn-primary btn-sm shrink-0"
              >
                Purchase course
                <ArrowRight width={14} height={14} />
              </Link>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            {previous ? (
              <Link href={`/learn/${course.slug}/${previous.id}`} className="btn btn-ghost btn-sm">
                <ArrowLeft width={15} height={15} />
                Previous
              </Link>
            ) : (
              <Link href="/learn" className="btn btn-ghost btn-sm">
                <ArrowLeft width={15} height={15} />
                My courses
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
                pendingLabel={completed.has(lesson.id) ? "Undoing…" : "Marking complete…"}
              >
                {completed.has(lesson.id) ? (
                  <>
                    <CheckCircle width={14} height={14} />
                    Done · undo
                  </>
                ) : (
                  <>
                    <Check width={14} height={14} />
                    Mark complete
                  </>
                )}
              </SubmitButton>
            </form>
          </div>

          <div className="mt-4 flex justify-end">
            {next ? (
              <Link href={`/learn/${course.slug}/${next.id}`} className="btn btn-outline btn-sm">
                Next lesson
                <ArrowRight width={15} height={15} />
              </Link>
            ) : (
              <Link href="/learn" className="btn btn-outline btn-sm">
                All courses
                <ArrowRight width={15} height={15} />
              </Link>
            )}
          </div>
        </div>

        <aside className="min-w-0">
          <div className="card overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            <div className="border-b border-line p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">
                Course progress
              </p>
              <h2 className="mt-1.5 text-sm font-semibold leading-snug">{course.title}</h2>
              <div className="mt-3 flex items-center justify-between text-[11px] text-faint">
                <span>
                  {doneCount} of {flat.length} lessons
                </span>
                <span className="font-semibold text-muted">{percent}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                <div
                  className="h-full rounded-full bg-accent transition-[width]"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <Link
                href="/learn"
                className="mt-3 inline-block text-xs text-accent hover:underline"
              >
                Back to my courses
              </Link>
            </div>

            {sections.map((section) => (
              <div key={section.id}>
                <p className="px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">
                  {String(section.sectionIndex + 1).padStart(2, "0")} · {section.title}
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
                              : "border-transparent text-muted hover:bg-surface-2 hover:text-ink"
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
                            <span className="block truncate leading-snug">{item.title}</span>
                            {item.durationMinutes > 0 ? (
                              <span className="mt-0.5 block text-[10px] text-faint">
                                {item.durationMinutes} min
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
