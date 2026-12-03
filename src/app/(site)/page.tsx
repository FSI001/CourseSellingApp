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

function StepPanel({ index }: { index: number }) {
  return (
    <div className="relative flex h-44 items-center justify-center overflow-hidden border-b border-line/70 bg-[#0d0b09]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 90% at 50% 125%, rgba(212,160,60,0.2) 0%, rgba(212,160,60,0.04) 42%, transparent 72%)",
        }}
      />
      <span aria-hidden className="absolute h-28 w-28 rounded-full border border-accent/25" />
      <span aria-hidden className="absolute h-44 w-44 rounded-full border border-accent/10" />
      <span aria-hidden className="absolute h-[13.5rem] w-[13.5rem] rounded-full border border-line/70" />
      <span className="display relative text-[4.25rem] leading-none text-accent/85">
        {String(index + 1).padStart(2, "0")}
      </span>
    </div>
  );
}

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
      <section className="relative overflow-hidden border-b border-line/70">
        <div aria-hidden className="hero-grid" />
        <div aria-hidden className="hero-orb" />
        <div className="page relative py-20 sm:py-28 lg:py-32">
          <div className="hero-enter max-w-4xl">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white/[0.035] px-4 py-2 text-[13px] text-muted backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_rgba(212,160,60,0.9)]" />
              {localized(locale, settings.tagline, settings.taglineBn)}
            </span>

            <h1 className="display mt-7 text-[clamp(2.9rem,7vw,5.6rem)] tracking-[-0.035em] text-ink">
              {localized(locale, settings.heroTitle, settings.heroTitleBn)}
            </h1>

            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {localized(locale, settings.heroSubtitle, settings.heroSubtitleBn)}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/courses" className="btn btn-primary btn-lg btn-breathe">
                {tc("browseCourses")}
                <ArrowRight width={17} height={17} />
              </Link>
              <Link href="/contact" className="btn btn-outline btn-lg">
                {t("ctaAsk")}
              </Link>
            </div>

            <dl className="mt-14 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-6 border-t border-line pt-7 sm:grid-cols-4">
              {statItems.map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    {item.label}
                  </dt>
                  <dd className="mt-1.5 text-[15px] font-medium text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="page py-20 sm:py-24">
        <div className="reveal flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="eyebrow">{t("startHere")}</span>
            <h2 className="display mt-4 text-[clamp(2rem,4vw,3.1rem)] text-ink">
              {t("featuredTitle")}
            </h2>
          </div>
          <Link href="/courses" className="btn btn-ghost btn-sm">
            {tc("allCourses")}
            <ArrowRight width={15} height={15} />
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="reveal mt-10 card p-12 text-center">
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

      <section className="relative border-y border-line/70 bg-[#0d0b09]/70">
        <div className="page py-20 sm:py-24">
          <div className="reveal max-w-2xl">
            <span className="eyebrow">{t("howTitle")}</span>
            <h2 className="display mt-4 text-[clamp(2rem,4vw,3.1rem)] text-ink">
              {t("howHeading")}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">{t("howBody")}</p>
          </div>

          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="reveal card overflow-hidden">
                <StepPanel index={index} />
                <div className="p-6">
                  <p className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                    <step.icon className="h-4 w-4" />
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="display mt-4 text-[22px] text-ink">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="page py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div className="reveal">
            <span className="eyebrow">{t("getTitle")}</span>
            <h2 className="display mt-4 text-[clamp(2rem,4vw,3.1rem)] text-ink">
              {t("getHeading")}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              {t("getBody")}
            </p>
          </div>

          <ul className="reveal grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {benefits.map((item) => (
              <li key={item.text} className="flex items-start gap-3 bg-[#100e0b] px-5 py-6">
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span className="text-sm leading-relaxed text-muted">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page pb-8">
        <div className="reveal relative overflow-hidden rounded-[1.5rem] border border-accent/25 bg-[#14110c] p-8 shadow-[inset_0_1px_0_rgba(255,248,230,0.08)] sm:p-14">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-accent/15 blur-[100px]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-96 rounded-full bg-accent/10 blur-[90px]"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <h2 className="display text-[clamp(1.8rem,3.4vw,2.6rem)] text-ink">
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
