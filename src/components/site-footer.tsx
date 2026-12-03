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

  const linkClass = "text-[13px] text-muted transition-colors hover:text-ink";

  return (
    <footer className="mt-24 border-t border-line bg-surface-2/40">
      <div className="page py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-[0.5rem] bg-ink text-[12px] font-semibold text-surface">
                {settings.siteName.trim().charAt(0).toUpperCase() || "M"}
              </span>
              <span className="text-[17px] font-semibold leading-none tracking-[-0.02em]">
                {settings.siteName}
              </span>
            </div>
            <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-muted">
              {localized(locale, settings.tagline, settings.taglineBn)}
            </p>
            <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-faint">
              {localized(locale, settings.footerNote, settings.footerNoteBn)}
            </p>
          </div>

          <div>
            <p className="text-[13px] font-semibold text-ink">{footer("learn")}</p>
            <ul className="mt-4 space-y-2.5">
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
            <p className="text-[13px] font-semibold text-ink">{footer("talk")}</p>
            <ul className="mt-4 space-y-2.5">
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
            <span className="inline-flex items-center gap-2 text-[color:var(--color-success)]">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {footer("status")}
            </span>
            <p>{footer("personal")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
