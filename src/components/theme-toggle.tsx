"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Moon, Sun } from "@/components/icons";

const STORAGE_KEY = "markup-theme";
const CHANGE_EVENT = "markup-theme";

type Theme = "light" | "dark";

function readTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function storedChoice(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * The theme lives as a `dark` class on <html>, applied before first paint by
 * the inline script in the root layout, so this only has to observe it.
 * With no stored choice the page follows the operating system; one click
 * stores an explicit choice and the OS stops mattering.
 */
function subscribe(onChange: () => void) {
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  const onMedia = (event: MediaQueryListEvent) => {
    if (storedChoice()) return;
    root.classList.toggle("dark", event.matches);
    onChange();
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    root.classList.toggle("dark", storedChoice() === "dark");
    onChange();
  };

  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  media.addEventListener("change", onMedia);

  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    media.removeEventListener("change", onMedia);
  };
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const t = useTranslations("common");
  // The server cannot know the stored theme, so it renders the light state and
  // the store settles it on the first client pass.
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as Theme);

  const toggle = useCallback(() => {
    const root = document.documentElement;
    const next: Theme = root.classList.contains("dark") ? "light" : "dark";
    root.classList.toggle("dark", next === "dark");

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice still applies to this page.
    }

    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const label = theme === "dark" ? t("themeToLight") : t("themeToDark");

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`btn btn-ghost btn-sm shrink-0 px-2 ${className}`}
    >
      {theme === "dark" ? <Sun width={17} height={17} /> : <Moon width={17} height={17} />}
    </button>
  );
}
