import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Download,
  ExternalLink,
  Layers,
  RefreshCw,
  Trash,
} from "@/components/icons";
import { AdminFlash } from "@/components/admin/flash";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { SubmitButton } from "@/components/submit-button";
import { CourseForm } from "@/components/admin/course-form";
import { CurriculumBuilder } from "@/components/admin/curriculum";
import { ResourcesPanel } from "@/components/admin/resources";
import { deleteCourse, togglePublished } from "@/lib/actions/admin-courses";
import { recalculateDuration } from "@/lib/actions/admin-curriculum";
import { getCourseById, getFilesByIds } from "@/lib/data";
import { formatDuration, formatPrice, levelLabel } from "@/lib/format";
import { blobAccess, storageMode } from "@/lib/storage";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const errors: Record<string, string> = {
  title: "Give the course a title of at least 3 characters.",
  video: "That YouTube link didn't contain a video id. Use a full link or the 11-character id.",
  file: "Choose a file before adding it to the course.",
  "section-title": "Give the section a name.",
  "lesson-title": "Give the lesson a name.",
};

export default async function EditCoursePage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;

  const course = await getCourseById(id);
  if (!course) notFound();

  const lessonFiles = await getFilesByIds(
    course.sections.flatMap((section) => section.lessons.map((lesson) => lesson.fileId ?? "")),
  );

  const lessonCount = course.sections.reduce((sum, section) => sum + section.lessons.length, 0);
  const minutes = course.sections.reduce(
    (sum, section) =>
      sum + section.lessons.reduce((inner, lesson) => inner + lesson.durationMinutes, 0),
    0,
  );

  const saved = single(query.saved) === "1";
  const created = single(query.created) === "1";
  const error = errors[single(query.error)];

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/courses" className="btn btn-ghost btn-sm -ml-2">
        <ArrowLeft width={15} height={15} />
        Courses
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">{levelLabel(course.level)}</span>
            <span
              className={`chip ${
                course.published ? "chip-accent" : ""
              }`}
            >
              {course.published ? "Live" : "Draft"}
            </span>
            {course.featured ? <span className="chip">Featured</span> : null}
          </div>
          <h1 className="display mt-4 truncate text-[30px] text-ink">{course.title}</h1>
          <p className="mt-1 text-sm text-faint">
            /{course.slug} · {formatPrice(course.priceCents)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/courses/${course.slug}`} target="_blank" className="btn btn-outline btn-sm">
            <ExternalLink width={14} height={14} />
            View
          </Link>
          <form action={togglePublished}>
            <input type="hidden" name="id" value={course.id} />
            <SubmitButton className="btn btn-outline btn-sm" pendingLabel="Updating…">
              {course.published ? "Unpublish" : "Publish"}
            </SubmitButton>
          </form>
        </div>
      </div>

      {created ? (
        <AdminFlash>
          Course created. Add a section below, then fill it with lessons.
        </AdminFlash>
      ) : null}
      {saved ? <AdminFlash>Changes saved.</AdminFlash> : null}
      {error ? <AdminFlash tone="error">{error}</AdminFlash> : null}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Sections", value: String(course.sections.length), icon: Layers },
          { label: "Lessons", value: String(lessonCount), icon: BookOpen },
          { label: "Runtime", value: formatDuration(minutes || course.durationMinutes), icon: Clock },
          { label: "Files", value: String(course.resources.length), icon: Download },
        ].map((stat) => (
          <div key={stat.label} className="card px-4 py-3.5">
            <stat.icon width={15} height={15} className="text-accent" />
            <p className="mt-2.5 truncate text-sm font-semibold text-ink">{stat.value}</p>
            <p className="text-[11px] text-faint">{stat.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="display text-[24px] text-ink">Course details</h2>
            <p className="mt-1 text-sm text-muted">
              What people see on the public course page.
            </p>
          </div>
          <form action={recalculateDuration}>
            <input type="hidden" name="courseId" value={course.id} />
            <SubmitButton className="btn btn-ghost btn-sm" pendingLabel="Recalculating…">
              <RefreshCw width={14} height={14} />
              Recalculate runtime
            </SubmitButton>
          </form>
        </div>

        <div className="card mt-5 p-6">
          <CourseForm course={course} uploadMode={storageMode()} blobAccess={blobAccess()} />
        </div>
      </section>

      <CurriculumBuilder
        courseId={course.id}
        sections={course.sections}
        files={lessonFiles}
        uploadMode={storageMode()}
        blobAccess={blobAccess()}
      />

      <ResourcesPanel
        courseId={course.id}
        resources={course.resources}
        uploadMode={storageMode()}
        blobAccess={blobAccess()}
      />

      <section className="mt-12 border-t border-line pt-6">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-danger)]">
          Danger zone
        </h2>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(210,81,111,0.28)] bg-[rgba(210,81,111,0.05)] px-5 py-4">
          <div>
            <p className="text-sm text-ink">Delete this course</p>
            <p className="mt-0.5 text-xs text-faint">
              Removes its sections, lessons and file links. Uploaded files stay in storage.
            </p>
          </div>
          <form action={deleteCourse}>
            <input type="hidden" name="id" value={course.id} />
            <ConfirmSubmit message={`Delete "${course.title}" and all of its lessons?`}>
              <Trash width={14} height={14} />
              Delete course
            </ConfirmSubmit>
          </form>
        </div>
      </section>
    </div>
  );
}
