import Link from "next/link";
import { ArrowRight, ExternalLink, FileText, Plus } from "@/components/icons";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { SubmitButton } from "@/components/submit-button";
import { deleteCourse, togglePublished } from "@/lib/actions/admin-courses";
import { getAllCourses } from "@/lib/data";
import { formatPrice, levelLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const courses = await getAllCourses();

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[28px] text-ink">Courses</h1>
          <p className="mt-1 text-sm text-muted">
            {courses.length} {courses.length === 1 ? "course" : "courses"} in total.
          </p>
        </div>
        <Link href="/admin/courses/new" className="btn btn-primary btn-sm">
          <Plus width={15} height={15} />
          New course
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <FileText width={24} height={24} className="mx-auto text-faint" />
          <p className="mt-4 text-sm text-muted">No courses yet. Create the first one.</p>
          <Link href="/admin/courses/new" className="btn btn-primary btn-sm mt-5">
            New course
          </Link>
        </div>
      ) : (
        <div className="card mt-6 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
              <tr>
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="hidden px-3 py-3 font-medium sm:table-cell">Lessons</th>
                <th className="hidden px-3 py-3 font-medium md:table-cell">Price</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {courses.map((course) => (
                <tr key={course.id} className="align-middle">
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/courses/${course.id}`} className="group flex items-center gap-3">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-ink group-hover:text-accent">
                          {course.title}
                        </span>
                        <span className="block text-xs text-faint">
                          /{course.slug} · {levelLabel(course.level)}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="hidden px-3 py-3.5 text-muted sm:table-cell">{course.lessonCount}</td>
                  <td className="hidden px-3 py-3.5 text-muted md:table-cell">
                    {formatPrice(course.priceCents)}
                  </td>
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        course.published ? "text-[color:var(--color-success)]" : "text-faint"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          course.published
                            ? "bg-[color:var(--color-success)] shadow-[0_0_8px_rgba(74,169,106,0.8)]"
                            : "bg-faint"
                        }`}
                      />
                      {course.published ? "Live" : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/courses/${course.id}`} className="btn btn-ghost btn-sm">
                        Edit
                      </Link>
                      <Link
                        href={`/courses/${course.slug}`}
                        target="_blank"
                        className="btn btn-ghost btn-sm px-2"
                        aria-label="View on site"
                      >
                        <ExternalLink width={14} height={14} />
                      </Link>
                      <form action={togglePublished}>
                        <input type="hidden" name="id" value={course.id} />
                        <SubmitButton className="btn btn-ghost btn-sm" pendingLabel="Updating…">
                          {course.published ? "Unpublish" : "Publish"}
                        </SubmitButton>
                      </form>
                      <form action={deleteCourse}>
                        <input type="hidden" name="id" value={course.id} />
                        <ConfirmSubmit message={`Delete "${course.title}" and all of its lessons?`}>
                          Delete
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-6 flex items-center gap-1.5 text-xs text-faint">
        <ArrowRight width={13} height={13} />
        Unpublished courses are invisible on the public site, but you can preview them from the
        course page.
      </p>
    </div>
  );
}
