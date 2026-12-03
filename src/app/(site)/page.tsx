import Link from "next/link";
import type { Metadata } from "next";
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

export const metadata: Metadata = {
  verification: {
    google: "jjwR0VvJB5doVE0AWzcvenLLOjZ2laCBgNNtEk6eagY",
  },
};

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

  const statItems = [
    { label: t("statsCourses"), value: formatNumber(stats.courses, locale) },
    { label: t("statsLessons"), value: formatNumber(stats.lessons, locale) },
    ...(stats.enrollments > 0
      ? [{ label: t("statsStudents"), value: formatNumber(stats.enrollments, locale) }]
      : []),
    { label: t("statsAccess"), value: t("statsLifetime") },
  ];

  return (
    <>
      <section className="border-b border-line/70">
        <div className="page pb-16 pt-20 sm:pb-20 sm:pt-28 lg:pt-32">
          <div className="hero-enter max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {localized(locale, settings.tagline, settings.taglineBn)}
            </span>

            <h1 className="display mt-7 text-[clamp(2.7rem,6.4vw,4.9rem)] text-ink">
              {localized(locale, settings.heroTitle, settings.heroTitleBn)}
            </h1>

            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted sm:text-lg">
              {localized(locale, settings.heroSubtitle, settings.heroSubtitleBn)}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/courses" className="btn btn-primary btn-lg">
                {tc("browseCourses")}
                <ArrowRight width={17} height={17} />
              </Link>
              <Link href="/contact" className="btn btn-ghost btn-lg">
                {t("ctaAsk")}
              </Link>
            </div>

            <dl className="mt-14 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-7 border-t border-line pt-8 sm:grid-cols-4">
              {statItems.map((item) => (
                <div key={item.label}>
                  <dd className="text-[20px] font-semibold tracking-[-0.02em] text-ink tabular-nums">
                    {item.value}
                  </dd>
                  <dt className="mt-1 text-[13px] text-muted">{item.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="page py-20 sm:py-24">
        <div className="reveal flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-[13px] font-medium text-accent">{t("startHere")}</p>
            <h2 className="display mt-3 text-[clamp(1.9rem,3.6vw,2.75rem)] text-ink">
              {t("featuredTitle")}
            </h2>
          </div>
          <Link href="/courses" className="btn btn-ghost btn-sm">
            {tc("allCourses")}
            <ArrowRight width={15} height={15} />
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="reveal card mt-10 p-12 text-center">
            <Sparkles className="mx-auto text-accent" width={26} height={26} />
            <p className="mt-4 text-sm text-muted">{t("empty")}</p>
            <Link href="/admin" className="btn btn-outline btn-sm mt-5">
              {t("openAdmin")}
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((course) => (
              <div key={course.id} className="reveal">
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-line/70 bg-surface-2/60">
        <div className="page py-20 sm:py-24">
          <div className="reveal max-w-2xl">
            <p className="text-[13px] font-medium text-accent">{t("howTitle")}</p>
            <h2 className="display mt-3 text-[clamp(1.9rem,3.6vw,2.75rem)] text-ink">
              {t("howHeading")}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted sm:text-base">
              {t("howBody")}
            </p>
          </div>

          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="reveal card flex flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium tabular-nums text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <step.icon className="text-faint" width={18} height={18} />
                </div>
                <h3 className="display mt-8 text-[21px] text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="page py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div className="reveal">
            <p className="text-[13px] font-medium text-accent">{t("getTitle")}</p>
            <h2 className="display mt-3 text-[clamp(1.9rem,3.6vw,2.75rem)] text-ink">
              {t("getHeading")}
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
              {t("getBody")}
            </p>
          </div>

          <ul className="reveal grid gap-3 sm:grid-cols-2">
            {benefits.map((item) => (
              <li
                key={item.text}
                className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4"
              >
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span className="text-sm leading-relaxed text-muted">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page pb-8">
        <div className="reveal rounded-[1.75rem] border border-line bg-surface p-8 sm:p-14">
          <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <h2 className="display text-[clamp(1.75rem,3.2vw,2.4rem)] text-ink">
                {t("ctaTitle")}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{t("ctaBody")}</p>
            </div>
            <Link href="/contact" className="btn btn-primary btn-lg shrink-0">
              {t("ctaButton")}
              <ArrowRight width={16} height={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
