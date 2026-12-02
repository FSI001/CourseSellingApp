import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from "./config";

/**
 * The site is served from one set of URLs, so the locale comes from a cookie
 * instead of a `/bn` path segment. Existing links keep working.
 */
const loadMessages: Record<Locale, () => Promise<{ default: Record<string, unknown> }>> = {
  en: () => import("../../messages/en.json"),
  bn: () => import("../../messages/bn.json"),
};

export default getRequestConfig(async () => {
  const store = await cookies();
  const cookie = store.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookie) ? cookie : DEFAULT_LOCALE;

  return {
    locale,
    messages: (await loadMessages[locale]()).default,
    timeZone: "Asia/Dhaka",
  };
});
