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

  return (
    <footer className="mt-24 border-t border-line">
      <div className="page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-[13px] font-black text-accent-ink">
              {settings.siteName.trim().charAt(0).toUpperCase() || "M"}
            </span>
            <span className="text-[15px] font-semibold tracking-tight">{settings.siteName}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            {localized(locale, settings.tagline, settings.taglineBn)}
          </p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-faint">
            {localized(locale, settings.footerNote, settings.footerNoteBn)}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">
            {footer("learn")}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/courses" className="text-muted transition-colors hover:text-ink">
                {t("allCourses")}
              </Link>
            </li>
            <li>
              <Link href="/login" className="text-muted transition-colors hover:text-ink">
                {t("signIn")}
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-muted transition-colors hover:text-ink">
                {t("about")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">
            {footer("talk")}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/contact" className="text-muted transition-colors hover:text-ink">
                {t("contact")}
              </Link>
            </li>
            <li>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="text-muted transition-colors hover:text-ink"
              >
                {settings.contactEmail}
              </a>
            </li>
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted transition-colors hover:text-ink"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="page flex flex-col gap-2 py-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{footer("rights", { year, siteName: settings.siteName })}</p>
          <p>{footer("personal")}</p>
        </div>
      </div>
    </footer>
  );
}
