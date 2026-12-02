"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Globe } from "@/components/icons";
import { setLocale } from "@/lib/actions/locale";

type Props = {
  /** "header" sits in the top bar, "menu" fills the mobile menu. */
  variant?: "header" | "menu";
};

export function LocaleSwitch({ variant = "header" }: Props) {
  const locale = useLocale();
  const t = useTranslations("common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const next = locale === "bn" ? "en" : "bn";

  function switchLocale() {
    startTransition(async () => {
      await setLocale(next);
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={switchLocale}
      disabled={pending}
      lang={next}
      aria-label={t("switchLanguage")}
      className={
        variant === "menu"
          ? "btn btn-outline w-full"
          : "btn btn-outline btn-sm shrink-0 whitespace-nowrap"
      }
    >
      <Globe width={15} height={15} className="shrink-0" />
      {t("switchTo")}
    </button>
  );
}
