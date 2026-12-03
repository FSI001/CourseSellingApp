import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { LocaleSwitch } from "@/components/locale-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNav } from "@/components/mobile-nav";
import { HeaderScroll } from "@/components/header-scroll";
import { SubmitButton } from "@/components/submit-button";
import { logoutAction } from "@/lib/actions/auth";

function HeaderLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium text-muted transition-colors hover:text-ink"
    >
      {children}
    </Link>
  );
}

export async function SiteHeader() {
  const [user, settings, nav, t] = await Promise.all([
    getSession(),
    getSettings(),
    getTranslations("nav"),
    getTranslations("common"),
  ]);

  return (
    <header
      data-site-header
      className="site-header sticky top-0 z-40 border-b border-transparent"
    >
      <HeaderScroll />
      <div className="page flex h-14 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-[0.5rem] bg-ink text-[12px] font-semibold text-surface">
            {settings.siteName.trim().charAt(0).toUpperCase() || "M"}
          </span>
          <span className="text-[17px] font-semibold leading-none tracking-[-0.02em] text-ink">
            {settings.siteName}
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex">
          <HeaderLink href="/courses">{nav("courses")}</HeaderLink>
          <HeaderLink href="/about">{nav("about")}</HeaderLink>
          <HeaderLink href="/contact">{nav("contact")}</HeaderLink>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <LocaleSwitch />
          <span aria-hidden className="mx-0.5 h-4 w-px bg-line" />
          {user ? (
            <>
              <Link
                href={user.role === "admin" ? "/admin" : "/learn"}
                className="btn btn-ghost btn-sm whitespace-nowrap"
              >
                {user.role === "admin" ? t("admin") : t("myCourses")}
              </Link>
              <form action={logoutAction}>
                <SubmitButton
                  className="btn btn-outline btn-sm whitespace-nowrap"
                  pendingLabel={t("signingOut")}
                >
                  {t("signOut")}
                </SubmitButton>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm whitespace-nowrap">
                {t("signIn")}
              </Link>
              <Link href="/signup" className="btn btn-outline btn-sm whitespace-nowrap">
                {t("createAccount")}
              </Link>
            </>
          )}
          <Link href="/courses" className="btn btn-primary btn-sm ml-1 whitespace-nowrap">
            {t("browseCourses")}
          </Link>
        </div>

        <MobileNav signedIn={Boolean(user)} isAdmin={user?.role === "admin"} />
      </div>
    </header>
  );
}
