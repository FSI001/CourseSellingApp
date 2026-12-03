"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
} from "@/components/icons";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ unread, pending = 0 }: { unread: number; pending?: number }) {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 no-scrollbar lg:flex-col lg:overflow-visible lg:pb-0">
      {items.map((item) => {
        const active =
          item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-accent/[0.08] text-ink shadow-[inset_2px_0_0_var(--color-accent)]"
                : "text-muted hover:bg-white/[0.04] hover:text-ink"
            }`}
          >
            <item.icon width={16} height={16} className={active ? "text-accent" : ""} />
            {item.label}
            {item.href === "/admin/messages" && unread > 0 ? (
              <span className="ml-auto rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-ink">
                {unread}
              </span>
            ) : null}
            {item.href === "/admin/students" && pending > 0 ? (
              <span className="ml-auto rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-ink">
                {pending}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
