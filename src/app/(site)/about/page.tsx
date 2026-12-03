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
        <p className="text-[13px] font-medium text-accent">{t("eyebrow")}</p>
        <h1 className="display mt-4 text-[clamp(2.3rem,5vw,3.7rem)] text-ink">
          {localized(locale, settings.tagline, settings.taglineBn)}
        </h1>
        <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
          {t("intro", { siteName: settings.siteName })}
        </p>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
          {t("noUpsell")}
        </p>
      </div>

      <dl className="reveal mt-14 grid gap-6 border-t border-line pt-10 sm:grid-cols-3">
        {statsItems.map((item) => (
          <div key={item.label}>
            <item.icon width={18} height={18} className="text-faint" />
            <dd className="display mt-5 text-[2.1rem] leading-none text-ink tabular-nums">
              {formatNumber(item.value, locale)}
            </dd>
            <dt className="mt-2 text-[13px] text-muted">{item.label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <section className="reveal">
          <h2 className="display text-[clamp(1.55rem,2.8vw,2rem)] text-ink">{t("howHeading")}</h2>
          <ul className="mt-7 space-y-5">
            {howItems.map((item) => (
              <li key={item.title} className="flex gap-3.5">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface-2 text-accent">
                  <Check width={14} height={14} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="reveal">
          <h2 className="display text-[clamp(1.55rem,2.8vw,2rem)] text-ink">{t("whoHeading")}</h2>
          <p className="mt-7 text-sm leading-relaxed text-muted">{t("whoP1")}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{t("whoP2")}</p>

          <div className="card mt-8 p-6">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface-2 text-accent">
              <Download width={17} height={17} />
            </span>
            <p className="mt-4 text-sm font-semibold text-ink">{t("downloadTitle")}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{t("downloadBody")}</p>
          </div>
        </section>
      </div>

      <div className="reveal mt-16 rounded-[1.75rem] border border-line bg-surface p-8 sm:p-12">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="display text-[clamp(1.6rem,3vw,2.2rem)] text-ink">{t("ctaTitle")}</h2>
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
