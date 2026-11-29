import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Lock } from "@/components/icons";
import { CourseCover } from "@/components/course-cover";
import { requireUser } from "@/lib/auth";
import { getCourseBySlug, isEnrolled } from "@/lib/data";
import { formatDuration, formatPrice, levelLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export default async function LearnCoursePage({ params }: PageProps) {
  const { slug } = await params;
  const user = await requireUser(`/learn/${slug}`);
  const course = await getCourseBySlug(slug, { includeUnpublished: user.role === "admin" });

  if (!course) notFound();

  const enrolled = user.role === "admin" || (await isEnrolled(user.id, course.id));
  const lessons = course.sections.flatMap((section) =>
    section.lessons.map((lesson) => ({ ...lesson, sectionTitle: section.title })),
  );

  const firstAccessible = lessons.find((lesson) => enrolled || lesson.isFree);
  if (firstAccessible) redirect(`/learn/${course.slug}/${firstAccessible.id}`);

  const totalMinutes = lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-14 sm:px-6 sm:py-20">
      <Link href="/learn" className="btn btn-ghost btn-sm -ml-2">
        <ArrowLeft width={15} height={15} />
        My courses
      </Link>

      <div className="card mt-5 overflow-hidden">
        <CourseCover
          slug={course.slug}
          title={course.title}
          coverFileId={course.coverFileId}
          className="aspect-[16/9] w-full object-cover"
        />

        <div className="p-6">
          <span className="chip">{levelLabel(course.level)}</span>
          <h1 className="mt-3 text-xl font-semibold tracking-tight">{course.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {course.subtitle ||
              "This course isn't in your account yet. Buy it once and every lesson unlocks."}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-faint">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen width={14} height={14} />
              {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
            </span>
            <span>{formatDuration(totalMinutes || course.durationMinutes)}</span>
          </div>

          {lessons.length === 0 ? (
            <p className="mt-6 rounded-lg border border-line bg-bg px-4 py-3 text-sm text-muted">
              The lessons for this course are still being written. Check back soon.
            </p>
          ) : (
            <>
              <p className="mt-6 flex items-start gap-2 rounded-lg border border-line bg-bg px-4 py-3 text-sm text-muted">
                <Lock width={16} height={16} className="mt-0.5 shrink-0 text-faint" />
                This course isn&apos;t in your account, and none of its lessons are open previews.
              </p>

              <div className="mt-5 flex items-baseline justify-between">
                <p className="text-2xl font-semibold">{formatPrice(course.priceCents)}</p>
                <Link href={`/courses/${course.slug}`} className="text-xs text-accent hover:underline">
                  See what&apos;s inside
                </Link>
              </div>

              <Link
                href={`/contact?course=${encodeURIComponent(course.slug)}`}
                className="btn btn-primary mt-4 w-full"
              >
                Purchase course
                <ArrowRight width={15} height={15} />
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
