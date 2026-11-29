import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Sparkles } from "@/components/icons";
import { CourseCover } from "@/components/course-cover";
import { requireUser } from "@/lib/auth";
import { getAllCourses, getCompletedCounts, getEnrolledCourses } from "@/lib/data";
import { levelLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function LearnHomePage() {
  const user = await requireUser("/learn");
  const isAdmin = user.role === "admin";

  const [courses, completed] = await Promise.all([
    isAdmin ? getAllCourses() : getEnrolledCourses(user.id),
    getCompletedCounts(user.id),
  ]);

  const firstName = user.name.trim().split(/\s+/)[0] || "there";

  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">My courses</span>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {courses.length === 0
              ? "Your courses will appear here."
              : "Pick up where you left off, or start something new."}
          </p>
        </div>
        <Link href="/courses" className="btn btn-outline btn-sm">
          Browse the catalogue
          <ArrowRight width={14} height={14} />
        </Link>
      </div>

      {isAdmin ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent/[0.06] px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-muted">
            <Sparkles width={16} height={16} className="shrink-0 text-accent" />
            You&apos;re an admin, so every course is open to you, drafts included.
          </p>
          <Link href="/admin" className="btn btn-ghost btn-sm shrink-0">
            Admin panel
          </Link>
        </div>
      ) : null}

      {courses.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <GraduationCap width={26} height={26} className="mx-auto text-faint" />
          <h2 className="mt-4 text-base font-semibold">No courses yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
            Once a course is added to your account, it shows up here with every lesson and file
            unlocked.
          </p>
          <Link href="/courses" className="btn btn-primary btn-sm mt-5">
            <BookOpen width={15} height={15} />
            See the courses
          </Link>
        </div>
      ) : (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => {
            const total = course.lessonCount;
            const done = Math.min(completed.get(course.id) ?? 0, total);
            const percent = total > 0 ? Math.round((done / total) * 100) : 0;

            return (
              <Link
                key={course.id}
                href={`/learn/${course.slug}`}
                className="card group flex flex-col overflow-hidden transition-colors hover:border-line-strong"
              >
                <CourseCover
                  slug={course.slug}
                  title={course.title}
                  coverFileId={course.coverFileId}
                  className="aspect-[16/9] w-full object-cover"
                />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">
                      {levelLabel(course.level)}
                    </span>
                    {!course.published ? <span className="chip">Draft</span> : null}
                  </div>

                  <h2 className="mt-2 line-clamp-2 text-base font-semibold leading-snug transition-colors group-hover:text-accent">
                    {course.title}
                  </h2>
                  {course.subtitle ? (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {course.subtitle}
                    </p>
                  ) : null}

                  <div className="mt-auto pt-5">
                    <div className="flex items-center justify-between text-[11px] text-faint">
                      <span>
                        {done} of {total} {total === 1 ? "lesson" : "lessons"}
                      </span>
                      <span className="font-semibold text-muted">{percent}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                      <div
                        className="h-full rounded-full bg-accent transition-[width]"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <span className="btn btn-outline btn-sm mt-4 w-full">
                      {done > 0 ? "Continue" : "Start course"}
                      <ArrowRight width={14} height={14} />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
