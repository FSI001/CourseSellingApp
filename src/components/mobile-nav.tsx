"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, Menu, X } from "@/components/icons";
import { LocaleSwitch } from "@/components/locale-switch";
import { ThemeToggle } from "@/components/theme-toggle";

type Props = {
  signedIn: boolean;
  isAdmin: boolean;
};

export function MobileNav({ signedIn, isAdmin }: Props) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const nav = useTranslations("nav");
  const t = useTranslations("common");
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const links = [
    { href: "/courses", label: nav("courses") },
    { href: "/about", label: nav("about") },
    { href: "/contact", label: nav("contact") },
  ];

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="btn btn-ghost btn-sm px-2"
        aria-expanded={open}
        aria-label={open ? t("closeMenu") : t("openMenu")}
      >
        {open ? <X width={20} height={20} /> : <Menu width={20} height={20} />}
      </button>

      {open ? (
        <div className="sheet fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-bg/95 backdrop-blur-2xl" onClick={close} />

          <div className="relative flex h-full flex-col overflow-y-auto px-6 pb-8 pt-3">
            <div className="flex h-11 items-center justify-end gap-1">
              <ThemeToggle />
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="btn btn-ghost px-2"
                aria-label={t("closeMenu")}
              >
                <X width={22} height={22} />
              </button>
            </div>

            <nav className="mt-8 flex flex-col">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className="flex items-center justify-between border-b border-line py-4 text-[26px] font-semibold tracking-[-0.02em] text-ink"
                >
                  {link.label}
                  <ArrowRight width={18} height={18} className="text-faint" />
                </Link>
              ))}
            </nav>

            <div className="mt-auto flex flex-col gap-2 pt-10">
              <LocaleSwitch variant="menu" />
              {signedIn ? (
                <Link
                  href={isAdmin ? "/admin" : "/learn"}
                  onClick={close}
                  className="btn btn-outline"
                >
                  {isAdmin ? t("adminPanel") : t("myCourses")}
                </Link>
              ) : (
                <>
                  <Link href="/login" onClick={close} className="btn btn-outline">
                    {t("signIn")}
                  </Link>
                  <Link href="/signup" onClick={close} className="btn btn-outline">
                    {t("createAccount")}
                  </Link>
                </>
              )}
              <Link href="/courses" onClick={close} className="btn btn-primary btn-lg">
                {t("browseCourses")}
                <ArrowRight width={16} height={16} />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
