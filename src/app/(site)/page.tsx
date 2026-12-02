import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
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
import { formatNumber } from "@/lib/format";
import { localized } from "@/i18n/content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, featured, stats, t, tc, locale] = await Promise.all([
    getSettings(),
    getFeaturedCourses(3),
    getStats(),
    getTranslations("home"),
    getTranslations("common"),
    getLocale(),
  ]);

  const steps = [
    { icon: BookOpen, title: t("steps.0.title"), body: t("steps.0.body") },
    { icon: Mail, title: t("steps.1.title"), body: t("steps.1.body") },
    { icon: GraduationCap, title: t("steps.2.title"), body: t("steps.2.body") },
  ];

  const benefits = [
    { icon: Layers, text: t("benefits.0") },
    { icon: CheckCircle, text: t("benefits.1") },
    { icon: BookOpen, text: t("benefits.2") },
    { icon: Lock, text: t("benefits.3") },
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-accent/10 blur-[120px]"
        />
        <div className="page relative py-20 sm:py-28">
          <div className="max-w-3xl">
            <span className="eyebrow">{localized(locale, settings.tagline, settings.taglineBn)}</span>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-6xl">
              {localized(locale, settings.heroTitle, settings.heroTitleBn)}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {localized(locale, settings.heroSubtitle, settings.heroSubtitleBn)}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/courses" className="btn btn-primary btn-lg">
                {tc("browseCourses")}
                <ArrowRight width={17} height={17} />
              </Link>
              <Link href="/contact" className="btn btn-outline btn-lg">
                {t("ctaAsk")}
              </Link>
            </div>

            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4 text-sm">
              <div>
                <dt className="text-faint">{t("statsCourses")}</dt>
                <dd className="mt-0.5 text-lg font-semibold text-ink">
                  {formatNumber(stats.courses, locale)}
                </dd>
              </div>
              <div>
                <dt className="text-faint">{t("statsLessons")}</dt>
                <dd className="mt-0.5 text-lg font-semibold text-ink">
                  {formatNumber(stats.lessons, locale)}
                </dd>
              </div>
              {stats.enrollments > 0 ? (
                <div>
                  <dt className="text-faint">{t("statsStudents")}</dt>
                  <dd className="mt-0.5 text-lg font-semibold text-ink">
                    {formatNumber(stats.enrollments, locale)}
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-faint">{t("statsAccess")}</dt>
                <dd className="mt-0.5 text-lg font-semibold text-ink">{t("statsLifetime")}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="page py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">{t("startHere")}</span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("featuredTitle")}
            </h2>
          </div>
          <Link href="/courses" className="btn btn-ghost btn-sm">
            {tc("allCourses")}
            <ArrowRight width={15} height={15} />
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="mt-8 card p-10 text-center">
            <Sparkles className="mx-auto text-accent" width={26} height={26} />
            <p className="mt-4 text-sm text-muted">{t("empty")}</p>
            <Link href="/admin" className="btn btn-outline btn-sm mt-5">
              {t("openAdmin")}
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
            <span className="eyebrow">{t("howTitle")}</span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("howHeading")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{t("howBody")}</p>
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
            <span className="eyebrow">{t("getTitle")}</span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("getHeading")}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">{t("getBody")}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {benefits.map((item) => (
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
              <h2 className="text-2xl font-semibold tracking-tight">{t("ctaTitle")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t("ctaBody")}</p>
            </div>
            <Link href="/contact" className="btn btn-primary shrink-0">
              {t("ctaButton")}
              <ArrowRight width={16} height={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
