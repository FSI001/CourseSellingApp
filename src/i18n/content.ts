/**
 * Course, section and lesson text is written by hand in both languages.
 * Bangla is optional per field, so anything missing falls back to English
 * rather than showing an empty heading.
 */
export function localized(locale: string, english: string, bangla?: string | null) {
  if (locale === "bn" && bangla && bangla.trim().length > 0) return bangla;
  return english;
}

export function localizedList(locale: string, english: string[], bangla?: string[] | null) {
  if (locale === "bn" && bangla && bangla.length > 0) return bangla;
  return english;
}
