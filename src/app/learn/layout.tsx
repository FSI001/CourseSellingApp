import Link from "next/link";
import { ExternalLink } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { logoutAction } from "@/lib/actions/auth";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My courses",
  robots: { index: false, follow: false },
};

export default async function LearnLayout({ children }: { children: React.ReactNode }) {
  const [user, settings] = await Promise.all([requireUser(), getSettings()]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/learn" className="flex shrink-0 items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-[13px] font-black text-accent-ink">
                {settings.siteName.trim().charAt(0).toUpperCase() || "M"}
              </span>
              <span className="hidden text-sm font-semibold tracking-tight sm:block">
                {settings.siteName}
              </span>
            </Link>
            <span className="hidden h-5 w-px bg-line sm:block" />
            <Link
              href="/learn"
              className="truncate text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              My courses
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Link href="/courses" className="btn btn-ghost btn-sm hidden sm:inline-flex">
              Browse courses
            </Link>
            <Link
              href="/"
              target="_blank"
              className="btn btn-ghost btn-sm hidden px-2 md:inline-flex"
              aria-label="View site"
            >
              <ExternalLink width={15} height={15} />
            </Link>
            <span className="mx-1 hidden max-w-[160px] truncate text-xs text-faint lg:block">
              {user.email}
            </span>
            <form action={logoutAction}>
              <SubmitButton className="btn btn-outline btn-sm" pendingLabel="Signing out…">
                Sign out
              </SubmitButton>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
