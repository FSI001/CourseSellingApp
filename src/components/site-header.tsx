import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { LocaleSwitch } from "@/components/locale-switch";
import { MobileNav } from "@/components/mobile-nav";
import { HeaderScroll } from "@/components/header-scroll";
import { SubmitButton } from "@/components/submit-button";
import { logoutAction } from "@/lib/actions/auth";

function HeaderLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="relative whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium tracking-wide text-muted transition-colors after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent/70 after:transition-transform after:duration-300 hover:text-ink hover:after:scale-x-100"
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
      <div className="page relative flex h-[4.5rem] items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-[0.55rem] border border-accent/55 bg-accent/[0.07] text-[13px] font-semibold text-accent shadow-[inset_0_1px_0_rgba(255,248,230,0.12)]">
            {settings.siteName.trim().charAt(0).toUpperCase() || "M"}
          </span>
          <span className="font-display text-[20px] leading-none tracking-tight text-ink">
            {settings.siteName}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <HeaderLink href="/courses">{nav("courses")}</HeaderLink>
          <HeaderLink href="/about">{nav("about")}</HeaderLink>
          <HeaderLink href="/contact">{nav("contact")}</HeaderLink>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LocaleSwitch />
          <span aria-hidden className="mx-1 h-5 w-px bg-line" />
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
