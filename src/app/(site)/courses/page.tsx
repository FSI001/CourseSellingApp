import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard } from "@/components/course-card";
import { Search } from "@/components/icons";
import { getPublishedCourses } from "@/lib/data";
import { LEVELS, levelLabel } from "@/lib/format";

/** The URL keeps `level` as the filter key so existing links continue to work. */

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Courses",
  description: "Browse every course, see the full curriculum and the free preview lessons.",
};

type SearchParams = Promise<{ q?: string | string[]; level?: string | string[] }>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function CoursesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = single(params.q).trim();
  const level = single(params.level);

  const courses = await getPublishedCourses();

  const filtered = courses.filter((course) => {
    const matchesLevel = !level || course.level === level;
    if (!matchesLevel) return false;
    if (!query) return true;
    const haystack = `${course.title} ${course.subtitle}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  const levelHref = (value: string) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (value) search.set("level", value);
    const suffix = search.toString();
    return suffix ? `/courses?${suffix}` : "/courses";
  };

  return (
    <div className="page py-14 sm:py-16">
      <div className="max-w-2xl">
        <span className="eyebrow">The catalogue</span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Courses</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Each course is a complete path: ordered lessons, files you keep, and free previews so you
          can see the teaching style before you buy.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between">
        <form action="/courses" method="get" className="relative w-full sm:max-w-xs">
          <Search
            width={16}
            height={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
          />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search courses"
            aria-label="Search courses"
            className="input pl-9"
          />
          {level ? <input type="hidden" name="level" value={level} /> : null}
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href={levelHref("")}
            className={level === "" ? "chip chip-accent" : "chip hover:text-ink"}
          >
            All categories
          </Link>
          {LEVELS.map((value) => (
            <Link
              key={value}
              href={levelHref(value)}
              className={level === value ? "chip chip-accent" : "chip hover:text-ink"}
            >
              {levelLabel(value)}
            </Link>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card mt-10 p-10 text-center">
          <p className="text-sm text-muted">
            {courses.length === 0
              ? "No courses are published yet. Check back soon."
              : "Nothing matches that search. Try a different word or category."}
          </p>
          {courses.length > 0 ? (
            <Link href="/courses" className="btn btn-outline btn-sm mt-5">
              Clear filters
            </Link>
          ) : null}
        </div>
      ) : (
        <>
          <p className="mt-6 text-xs text-faint">
            {filtered.length} {filtered.length === 1 ? "course" : "courses"}
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
