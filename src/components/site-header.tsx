import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { LocaleSwitch } from "@/components/locale-switch";
import { MobileNav } from "@/components/mobile-nav";
import { SubmitButton } from "@/components/submit-button";
import { logoutAction } from "@/lib/actions/auth";

function HeaderLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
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
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="page relative flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-[13px] font-black text-accent-ink">
            {settings.siteName.trim().charAt(0).toUpperCase() || "M"}
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-ink">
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
          <Link href="/courses" className="btn btn-primary btn-sm whitespace-nowrap">
            {t("browseCourses")}
          </Link>
        </div>

        <MobileNav signedIn={Boolean(user)} isAdmin={user?.role === "admin"} />
      </div>
    </header>
  );
}
