import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Download, FileText, Play, Unlock } from "@/components/icons";
import { Paragraphs } from "@/components/paragraphs";
import { YouTubeEmbed } from "@/components/youtube-embed";
import { getSession } from "@/lib/auth";
import { getCourseBySlug, getFileById } from "@/lib/data";
import { formatBytes, formatDuration, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const user = await getSession();
  const course = await getCourseBySlug(slug, { includeUnpublished: user?.role === "admin" });
  const lesson = course?.sections.flatMap((section) => section.lessons).find((item) => item.id === lessonId);
  if (!course || !lesson) return { title: "Lesson not found" };
  return { title: `${lesson.title} — free preview`, description: course.subtitle || undefined };
}

export default async function PreviewLessonPage({ params }: PageProps) {
  const { slug, lessonId } = await params;
  const user = await getSession();
  const course = await getCourseBySlug(slug, { includeUnpublished: user?.role === "admin" });
  if (!course) notFound();

  const lesson = course.sections.flatMap((section) => section.lessons).find((item) => item.id === lessonId);
  if (!lesson || !lesson.isFree) notFound();

  const file = lesson.fileId ? await getFileById(lesson.fileId) : null;
  const totalLessons = course.sections.reduce((sum, section) => sum + section.lessons.length, 0);

  return (
    <div className="page py-10 sm:py-14">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-faint">
        <Link href="/courses" className="transition-colors hover:text-ink">
          Courses
        </Link>
        <span>/</span>
        <Link href={`/courses/${course.slug}`} className="transition-colors hover:text-ink">
          {course.title}
        </Link>
        <span>/</span>
        <span className="truncate text-muted">{lesson.title}</span>
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="chip chip-accent">
              <Unlock width={12} height={12} />
              Free preview
            </span>
            {lesson.durationMinutes > 0 ? (
              <span className="text-xs text-faint">{formatDuration(lesson.durationMinutes)}</span>
            ) : null}
          </div>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{lesson.title}</h1>

          {lesson.youtubeId ? (
            <div className="mt-6">
              <YouTubeEmbed id={lesson.youtubeId} title={lesson.title} />
            </div>
          ) : file ? (
            <div className="mt-6 card flex items-center gap-4 p-5">
              <FileText width={20} height={20} className="text-accent" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-faint">{formatBytes(file.size)}</p>
              </div>
              <a href={`/api/files/${file.id}`} className="btn btn-outline btn-sm">
                <Download width={14} height={14} />
                Download
              </a>
            </div>
          ) : (
            <div className="mt-6 card p-6 text-sm text-muted">
              This lesson has no video or file attached yet.
            </div>
          )}

          {lesson.description ? (
            <div className="mt-8">
              <Paragraphs text={lesson.description} />
            </div>
          ) : null}

          <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
            <Link href={`/courses/${course.slug}`} className="btn btn-ghost btn-sm">
              <ArrowLeft width={15} height={15} />
              Back to course
            </Link>
            <span className="text-xs text-faint">
              Preview {course.sections.flatMap((section) => section.lessons).filter((item) => item.isFree).findIndex((item) => item.id === lesson.id) + 1} of{" "}
              {course.sections.flatMap((section) => section.lessons).filter((item) => item.isFree).length}
            </span>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">
              Full course
            </p>
            <h2 className="mt-2 text-base font-semibold">{course.title}</h2>
            <p className="mt-2 text-sm text-muted">
              {totalLessons} lessons · {formatDuration(course.durationMinutes)}
            </p>
            <p className="mt-5 text-2xl font-semibold">{formatPrice(course.priceCents)}</p>
            <Link
              href={`/contact?course=${encodeURIComponent(course.slug)}`}
              className="btn btn-primary mt-4 w-full"
            >
              Purchase course
              <ArrowRight width={15} height={15} />
            </Link>
            <Link href={`/courses/${course.slug}`} className="btn btn-ghost mt-2 w-full">
              <Play width={14} height={14} />
              See the curriculum
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
