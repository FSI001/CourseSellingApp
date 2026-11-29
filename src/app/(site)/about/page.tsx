import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, Download, GraduationCap, Users } from "@/components/icons";
import { getSettings, getStats } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description: "How these courses are built and who they are for.",
};

export default async function AboutPage() {
  const [settings, stats] = await Promise.all([getSettings(), getStats()]);

  return (
    <div className="page py-14 sm:py-16">
      <div className="max-w-2xl">
        <span className="eyebrow">About</span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {settings.tagline}
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted">
          {settings.siteName} is a small, independent library of courses. Every lesson is recorded by
          hand, edited, and paired with the files you need to actually finish the work.
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted">
          There is no subscription and no upsell ladder. You buy a course, you get the course, and you
          keep it, including everything added later.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          { icon: BookOpen, value: stats.courses, label: "Courses" },
          { icon: GraduationCap, value: stats.lessons, label: "Lessons" },
          { icon: Users, value: stats.enrollments, label: "Enrollments" },
        ].map((item) => (
          <div key={item.label} className="card p-6">
            <item.icon width={18} height={18} className="text-accent" />
            <p className="mt-4 text-2xl font-semibold">{item.value}</p>
            <p className="text-xs uppercase tracking-[0.12em] text-faint">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-semibold tracking-tight">How the courses are built</h2>
          <ul className="mt-5 space-y-4">
            {[
              {
                title: "Project first",
                body: "Every course starts from something you will build, not a list of features to memorise.",
              },
              {
                title: "Short lessons",
                body: "Each video covers one idea. You can finish a lesson on a coffee break and come back later.",
              },
              {
                title: "Files you keep",
                body: "Slides, PDFs, templates and reference sheets are attached to the lessons that need them.",
              },
              {
                title: "Free previews",
                body: "Lessons marked free are open to everyone, so you can judge the teaching before buying.",
              },
            ].map((item) => (
              <li key={item.title} className="flex gap-3">
                <Check width={17} height={17} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold tracking-tight">Who it&apos;s for</h2>
          <p className="mt-5 text-sm leading-relaxed text-muted">
            People who learn by doing and want a straight path through a subject, without an
            hour-long introduction before the first useful sentence.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            If you are already an expert, some courses will be too slow. The free previews are there
            so you can check before spending anything.
          </p>

          <div className="mt-8 card p-6">
            <Download width={18} height={18} className="text-accent" />
            <p className="mt-3 text-sm font-semibold">Everything is downloadable</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Course files are regular PDFs, slides and documents. Keep them, print them, annotate
              them.
            </p>
          </div>
        </section>
      </div>

      <div className="mt-16 rounded-2xl border border-line bg-surface p-8 sm:p-10">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Ready to start?</h2>
            <p className="mt-1.5 text-sm text-muted">
              Browse the catalogue, or ask me which course fits.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/courses" className="btn btn-primary">
              Browse courses
              <ArrowRight width={16} height={16} />
            </Link>
            <Link href="/contact" className="btn btn-outline">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
