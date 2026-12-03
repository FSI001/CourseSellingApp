"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, Menu, X } from "@/components/icons";
import { LocaleSwitch } from "@/components/locale-switch";

type Props = {
  signedIn: boolean;
  isAdmin: boolean;
};

export function MobileNav({ signedIn, isAdmin }: Props) {
  const [open, setOpen] = useState(false);
  const nav = useTranslations("nav");
  const t = useTranslations("common");
  const close = () => setOpen(false);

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
        <div className="absolute inset-x-0 top-[4.5rem] border-b border-line bg-[#0b0a08]/95 px-5 pb-5 pt-3 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl">
          <nav className="flex flex-col">
            <Link
              href="/courses"
              onClick={close}
              className="rounded-lg px-2 py-2.5 text-sm text-ink transition-colors hover:bg-surface-2"
            >
              {nav("courses")}
            </Link>
            <Link
              href="/about"
              onClick={close}
              className="rounded-lg px-2 py-2.5 text-sm text-ink transition-colors hover:bg-surface-2"
            >
              {nav("about")}
            </Link>
            <Link
              href="/contact"
              onClick={close}
              className="rounded-lg px-2 py-2.5 text-sm text-ink transition-colors hover:bg-surface-2"
            >
              {nav("contact")}
            </Link>
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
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
            <Link href="/courses" onClick={close} className="btn btn-primary">
              {t("browseCourses")}
              <ArrowRight width={16} height={16} />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
