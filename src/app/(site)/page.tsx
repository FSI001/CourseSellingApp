import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  GraduationCap,
  Layers,
  Lock,
  Mail,
  Sparkles,
} from "@/components/icons";
import { CourseCard } from "@/components/course-card";
import { getFeaturedCourses, getSettings, getStats } from "@/lib/data";

export const dynamic = "force-dynamic";

const steps = [
  {
    icon: BookOpen,
    title: "Pick a course",
    body: "Every course page lists the full curriculum, the free preview lessons and every file you get.",
  },
  {
    icon: Mail,
    title: "Send a message",
    body: "Hit purchase and tell me which course you want. I reply with the details and how to pay.",
  },
  {
    icon: GraduationCap,
    title: "Start learning",
    body: "You get your own account, every video, every download, and lifetime access to updates.",
  },
];

export default async function HomePage() {
  const [settings, featured, stats] = await Promise.all([
    getSettings(),
    getFeaturedCourses(3),
    getStats(),
  ]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-accent/10 blur-[120px]"
        />
        <div className="page relative py-20 sm:py-28">
          <div className="max-w-3xl">
            <span className="eyebrow">{settings.tagline}</span>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-6xl">
              {settings.heroTitle}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {settings.heroSubtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/courses" className="btn btn-primary btn-lg">
                Browse courses
                <ArrowRight width={17} height={17} />
              </Link>
              <Link href="/contact" className="btn btn-outline btn-lg">
                Ask a question
              </Link>
            </div>

            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4 text-sm">
              <div>
                <dt className="text-faint">Courses</dt>
                <dd className="mt-0.5 text-lg font-semibold text-ink">{stats.courses}</dd>
              </div>
              <div>
                <dt className="text-faint">Lessons</dt>
                <dd className="mt-0.5 text-lg font-semibold text-ink">{stats.lessons}</dd>
              </div>
              {stats.enrollments > 0 ? (
                <div>
                  <dt className="text-faint">Students learning</dt>
                  <dd className="mt-0.5 text-lg font-semibold text-ink">{stats.enrollments}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-faint">Access</dt>
                <dd className="mt-0.5 text-lg font-semibold text-ink">Lifetime</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="page py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Start here</span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Courses built around real work
            </h2>
          </div>
          <Link href="/courses" className="btn btn-ghost btn-sm">
            All courses
            <ArrowRight width={15} height={15} />
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="mt-8 card p-10 text-center">
            <Sparkles className="mx-auto text-accent" width={26} height={26} />
            <p className="mt-4 text-sm text-muted">
              No courses are published yet. Sign in to the admin panel to add the first one.
            </p>
            <Link href="/admin" className="btn btn-outline btn-sm mt-5">
              Open admin
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-line bg-surface/40">
        <div className="page py-16 sm:py-20">
          <div className="max-w-2xl">
            <span className="eyebrow">How it works</span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Three steps, no checkout maze
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Payments are handled personally for now, so you talk to a person, not a payment widget.
            </p>
          </div>

          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="card p-6">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface-2 text-accent">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-faint">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-base font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="page py-16 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="eyebrow">What you get</span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Everything stays yours
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
              No subscriptions, no expiring links. Watch the lessons whenever you like and keep the
              files that come with them.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: Layers, text: "Structured lessons, in order" },
              { icon: CheckCircle, text: "Progress you can track" },
              { icon: BookOpen, text: "PDFs, slides and templates" },
              { icon: Lock, text: "Your account, not a link" },
            ].map((item) => (
              <li
                key={item.text}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3.5"
              >
                <item.icon className="h-4 w-4 shrink-0 text-accent" />
                <span className="text-sm text-muted">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page pb-20">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-8 sm:p-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-accent/10 blur-[90px]"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight">
                Not sure which course fits?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Tell me what you want to build and I&apos;ll point you at the right one, or tell you
                honestly if nothing here fits yet.
              </p>
            </div>
            <Link href="/contact" className="btn btn-primary shrink-0">
              Get in touch
              <ArrowRight width={16} height={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
