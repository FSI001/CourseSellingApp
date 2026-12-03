import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, BookOpen, Check, Download, GraduationCap, Users } from "@/components/icons";
import { getSettings, getStats } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { localized } from "@/i18n/content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("about");
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function AboutPage() {
  const [settings, stats, t, tc, locale] = await Promise.all([
    getSettings(),
    getStats(),
    getTranslations("about"),
    getTranslations("common"),
    getLocale(),
  ]);

  const statsItems = [
    { icon: BookOpen, value: stats.courses, label: t("statCourses") },
    { icon: GraduationCap, value: stats.lessons, label: t("statLessons") },
    { icon: Users, value: stats.enrollments, label: t("statEnrollments") },
  ];

  const howItems = [
    { title: t("how.0.title"), body: t("how.0.body") },
    { title: t("how.1.title"), body: t("how.1.body") },
    { title: t("how.2.title"), body: t("how.2.body") },
    { title: t("how.3.title"), body: t("how.3.body") },
  ];

  return (
    <div className="page py-16 sm:py-20">
      <div className="reveal max-w-3xl">
        <span className="eyebrow">{t("eyebrow")}</span>
        <h1 className="display mt-5 text-[clamp(2.4rem,5.4vw,4rem)] text-ink">
          {localized(locale, settings.tagline, settings.taglineBn)}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted">
          {t("intro", { siteName: settings.siteName })}
        </p>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{t("noUpsell")}</p>
      </div>

      <dl className="reveal mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
        {statsItems.map((item) => (
          <div key={item.label} className="bg-[#100e0b] p-6">
            <item.icon width={18} height={18} className="text-accent" />
            <dd className="display mt-5 text-[2.1rem] leading-none text-ink">
              {formatNumber(item.value, locale)}
            </dd>
            <dt className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
              {item.label}
            </dt>
          </div>
        ))}
      </dl>

      <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <section className="reveal">
          <h2 className="display text-[clamp(1.6rem,3vw,2.1rem)] text-ink">{t("howHeading")}</h2>
          <ul className="mt-7 space-y-5">
            {howItems.map((item) => (
              <li key={item.title} className="flex gap-3.5">
                <Check width={17} height={17} className="mt-1 shrink-0 text-accent" />
                <div>
                  <p className="text-sm font-medium text-ink">{item.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="reveal">
          <h2 className="display text-[clamp(1.6rem,3vw,2.1rem)] text-ink">{t("whoHeading")}</h2>
          <p className="mt-7 text-sm leading-relaxed text-muted">{t("whoP1")}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{t("whoP2")}</p>

          <div className="mt-8 card p-6">
            <Download width={18} height={18} className="text-accent" />
            <p className="mt-3.5 text-sm font-medium text-ink">{t("downloadTitle")}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{t("downloadBody")}</p>
          </div>
        </section>
      </div>

      <div className="reveal relative mt-16 overflow-hidden rounded-[1.5rem] border border-accent/25 bg-[#14110c] p-8 shadow-[inset_0_1px_0_rgba(255,248,230,0.08)] sm:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-accent/15 blur-[100px]"
        />
        <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="display text-[clamp(1.7rem,3.2vw,2.3rem)] text-ink">{t("ctaTitle")}</h2>
            <p className="mt-2 text-sm text-muted">{t("ctaBody")}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/courses" className="btn btn-primary">
              {tc("browseCourses")}
              <ArrowRight width={16} height={16} />
            </Link>
            <Link href="/contact" className="btn btn-outline">
              {tc("contact")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
