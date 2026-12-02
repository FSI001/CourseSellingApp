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
    <div className="page py-14 sm:py-16">
      <div className="max-w-2xl">
        <span className="eyebrow">{t("eyebrow")}</span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {localized(locale, settings.tagline, settings.taglineBn)}
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted">
          {t("intro", { siteName: settings.siteName })}
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted">{t("noUpsell")}</p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {statsItems.map((item) => (
          <div key={item.label} className="card p-6">
            <item.icon width={18} height={18} className="text-accent" />
            <p className="mt-4 text-2xl font-semibold">{formatNumber(item.value, locale)}</p>
            <p className="text-xs uppercase tracking-[0.12em] text-faint">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-semibold tracking-tight">{t("howHeading")}</h2>
          <ul className="mt-5 space-y-4">
            {howItems.map((item) => (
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
          <h2 className="text-xl font-semibold tracking-tight">{t("whoHeading")}</h2>
          <p className="mt-5 text-sm leading-relaxed text-muted">{t("whoP1")}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{t("whoP2")}</p>

          <div className="mt-8 card p-6">
            <Download width={18} height={18} className="text-accent" />
            <p className="mt-3 text-sm font-semibold">{t("downloadTitle")}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{t("downloadBody")}</p>
          </div>
        </section>
      </div>

      <div className="mt-16 rounded-2xl border border-line bg-surface p-8 sm:p-10">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{t("ctaTitle")}</h2>
            <p className="mt-1.5 text-sm text-muted">{t("ctaBody")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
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
