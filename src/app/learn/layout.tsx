import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ExternalLink } from "@/components/icons";
import { LocaleSwitch } from "@/components/locale-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import { SubmitButton } from "@/components/submit-button";
import { logoutAction } from "@/lib/actions/auth";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common");
  return {
    title: t("myCourses"),
    robots: { index: false, follow: false },
  };
}

export default async function LearnLayout({ children }: { children: React.ReactNode }) {
  const [user, settings, t] = await Promise.all([
    requireUser(),
    getSettings(),
    getTranslations("common"),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/learn" className="flex shrink-0 items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-[0.5rem] bg-ink text-[12px] font-semibold text-surface">
                {settings.siteName.trim().charAt(0).toUpperCase() || "M"}
              </span>
              <span className="hidden text-[15px] font-semibold tracking-[-0.02em] sm:block">
                {settings.siteName}
              </span>
            </Link>
            <span className="hidden h-5 w-px bg-line sm:block" />
            <Link
              href="/learn"
              className="truncate text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              {t("myCourses")}
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <ThemeToggle />
            <LocaleSwitch />
            <Link href="/courses" className="btn btn-ghost btn-sm hidden sm:inline-flex">
              {t("browseCourses")}
            </Link>
            <Link
              href="/"
              target="_blank"
              className="btn btn-ghost btn-sm hidden px-2 md:inline-flex"
              aria-label={t("viewSite")}
            >
              <ExternalLink width={15} height={15} />
            </Link>
            <span className="mx-1 hidden max-w-[160px] truncate text-xs text-faint lg:block">
              {user.email}
            </span>
            <form action={logoutAction}>
              <SubmitButton className="btn btn-outline btn-sm" pendingLabel={t("signingOut")}>
                {t("signOut")}
              </SubmitButton>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
