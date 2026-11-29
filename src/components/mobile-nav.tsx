"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "@/components/icons";

type Props = {
  signedIn: boolean;
  isAdmin: boolean;
  coursesLabel: string;
};

export function MobileNav({ signedIn, isAdmin, coursesLabel }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="btn btn-ghost btn-sm px-2"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
      >
        {open ? <X width={20} height={20} /> : <Menu width={20} height={20} />}
      </button>

      {open ? (
        <div className="absolute inset-x-0 top-16 border-b border-line bg-bg px-5 pb-5 pt-3 shadow-2xl">
          <nav className="flex flex-col">
            <Link href="/courses" className="rounded-lg px-2 py-2.5 text-sm text-ink hover:bg-surface-2">
              {coursesLabel}
            </Link>
            <Link href="/about" className="rounded-lg px-2 py-2.5 text-sm text-ink hover:bg-surface-2">
              About
            </Link>
            <Link href="/contact" className="rounded-lg px-2 py-2.5 text-sm text-ink hover:bg-surface-2">
              Contact
            </Link>
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
            {signedIn ? (
              <Link href={isAdmin ? "/admin" : "/learn"} className="btn btn-outline">
                {isAdmin ? "Admin panel" : "My courses"}
              </Link>
            ) : (
              <Link href="/login" className="btn btn-outline">
                Sign in
              </Link>
            )}
            <Link href="/courses" className="btn btn-primary">
              Browse courses
              <ArrowRight width={16} height={16} />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
