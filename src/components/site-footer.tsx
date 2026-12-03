import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { getSettings } from "@/lib/data";
import { localized } from "@/i18n/content";

export async function SiteFooter() {
  const [settings, footer, t, locale] = await Promise.all([
    getSettings(),
    getTranslations("footer"),
    getTranslations("common"),
    getLocale(),
  ]);
  const year = new Date().getFullYear();

  const socials = [
    { href: settings.youtubeUrl, label: "YouTube" },
    { href: settings.instagramUrl, label: "Instagram" },
    { href: settings.linkedinUrl, label: "LinkedIn" },
    { href: settings.xUrl, label: "X" },
  ].filter((item) => item.href.trim().length > 0);

  const linkClass = "text-muted transition-colors hover:text-accent";

  return (
    <footer className="mt-28 px-4 pb-5 sm:px-6">
      <div className="mx-auto w-full max-w-[82rem] rounded-[1.5rem] border border-line bg-[#141210] px-6 pb-6 pt-12 shadow-[inset_0_1px_0_rgba(255,248,230,0.06),0_50px_90px_-60px_rgba(0,0,0,0.95)] sm:px-10 sm:pt-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-[0.55rem] border border-accent/55 bg-accent/[0.07] text-[13px] font-semibold text-accent">
                {settings.siteName.trim().charAt(0).toUpperCase() || "M"}
              </span>
              <span className="font-display text-[21px] leading-none tracking-tight">
                {settings.siteName}
              </span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              {localized(locale, settings.tagline, settings.taglineBn)}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-faint">
              {localized(locale, settings.footerNote, settings.footerNoteBn)}
            </p>
          </div>

          <div>
            <p className="eyebrow">{footer("learn")}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/courses" className={linkClass}>
                  {t("allCourses")}
                </Link>
              </li>
              <li>
                <Link href="/login" className={linkClass}>
                  {t("signIn")}
                </Link>
              </li>
              <li>
                <Link href="/about" className={linkClass}>
                  {t("about")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow">{footer("talk")}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/contact" className={linkClass}>
                  {t("contact")}
                </Link>
              </li>
              <li>
                <a href={`mailto:${settings.contactEmail}`} className={`${linkClass} break-all`}>
                  {settings.contactEmail}
                </a>
              </li>
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className={linkClass}
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{footer("rights", { year, siteName: settings.siteName })}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--color-success)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--color-success)] shadow-[0_0_10px_rgba(74,169,106,0.8)]" />
              {footer("status")}
            </span>
            <p>{footer("personal")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
