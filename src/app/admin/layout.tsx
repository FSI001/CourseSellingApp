import Link from "next/link";
import { ExternalLink, LogOut } from "@/components/icons";
import { AdminNav } from "@/components/admin-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { SubmitButton } from "@/components/submit-button";
import { requireAdmin } from "@/lib/auth";
import { getAdminOverview, getSettings } from "@/lib/data";
import { logoutAction } from "@/lib/actions/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [overview, settings] = await Promise.all([getAdminOverview(), getSettings()]);

  return (
    <div lang="en" className="min-h-screen bg-bg lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="border-b border-line bg-surface-2/50 lg:border-b-0 lg:border-r">
        <div className="flex h-14 items-center gap-2.5 px-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-[0.5rem] bg-ink text-[12px] font-semibold text-surface">
              {settings.siteName.trim().charAt(0).toUpperCase() || "M"}
            </span>
            <span className="text-[17px] font-semibold leading-none tracking-[-0.02em]">
              {settings.siteName}
            </span>
          </Link>
          <span className="chip ml-auto lg:hidden">Admin</span>
        </div>

        <AdminNav unread={overview.unread} pending={overview.pendingRequests} />

        <div className="hidden px-3 pb-6 lg:block">
          <div className="mt-6 border-t border-line pt-4">
            <p className="truncate px-3 text-xs text-faint">{user.email}</p>
            <Link href="/" target="_blank" className="btn btn-ghost btn-sm mt-2 w-full justify-start">
              <ExternalLink width={15} height={15} />
              View site
            </Link>
            <form action={logoutAction}>
              <SubmitButton
                className="btn btn-ghost btn-sm w-full justify-start"
                pendingLabel="Signing out…"
              >
                <LogOut width={15} height={15} />
                Sign out
              </SubmitButton>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 hidden h-14 items-center justify-between border-b border-line bg-bg/75 px-8 backdrop-blur-xl lg:flex">
          <p className="text-[13px] font-medium text-faint">Admin panel</p>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/" target="_blank" className="btn btn-ghost btn-sm">
              <ExternalLink width={15} height={15} />
              View site
            </Link>
            <form action={logoutAction}>
              <SubmitButton className="btn btn-outline btn-sm" pendingLabel="Signing out…">
                Sign out
              </SubmitButton>
            </form>
          </div>
        </header>

        <main className="px-5 py-8 sm:px-8">{children}</main>

        <div className="flex gap-2 px-5 pb-8 lg:hidden">
          <Link href="/" target="_blank" className="btn btn-outline btn-sm flex-1">
            View site
          </Link>
          <form action={logoutAction} className="flex-1">
            <SubmitButton className="btn btn-outline btn-sm w-full" pendingLabel="Signing out…">
              Sign out
            </SubmitButton>
          </form>
        </div>
      </div>
    </div>
  );
}
