function numberFormat(locale: string) {
  return new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US");
}

/** Plain counts (stats, progress), in the digits of the active language. */
export function formatNumber(value: number, locale: string = "en") {
  return numberFormat(locale).format(value);
}

/**
 * `৳` stays in both languages. When Bangla is active the numerals are
 * rendered with Bangla digits (৳১,৫০০).
 */
export function formatPrice(cents: number, locale: string = "en") {
  if (!Number.isFinite(cents) || cents <= 0) return locale === "bn" ? "ফ্রি" : "Free";
  const amount = cents / 100;
  const digits = Number.isInteger(amount) ? 0 : 2;
  return `৳${new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(amount)}`;
}

export function formatDuration(minutes: number, locale: string = "en") {
  if (!minutes || minutes <= 0) return "—";
  const nf = numberFormat(locale);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hourUnit = locale === "bn" ? "ঘণ্টা" : "hr";
  const minuteUnit = locale === "bn" ? "মিনিট" : "min";

  if (hours === 0) return `${nf.format(rest)} ${minuteUnit}`;
  if (rest === 0) return `${nf.format(hours)} ${hourUnit}`;
  return `${nf.format(hours)} ${hourUnit} ${nf.format(rest)} ${minuteUnit}`;
}

export function formatDate(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatCount(count: number, singular: string, plural?: string) {
  return `${count} ${count === 1 ? singular : (plural ?? `${singular}s`)}`;
}

export function formatBytes(bytes: number, locale: string = "en") {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${numberFormat(locale).format(bytes)} B`;
  if (bytes < 1024 * 1024) return `${numberFormat(locale).format(Math.round(bytes / 1024))} KB`;
  return `${new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(bytes / (1024 * 1024))} MB`;
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

/** Accepts a full YouTube URL or a bare video id and returns the id. */
export function parseYouTubeId(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;

  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split("/").filter(Boolean);
      const marker = parts.findIndex((p) => ["embed", "shorts", "live"].includes(p));
      if (marker >= 0 && parts[marker + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[marker + 1])) {
        return parts[marker + 1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

/** Course categories. Stored in courses.level for compatibility with existing data. */
export const LEVELS = ["ssc", "hsc", "other"] as const;
export type Level = (typeof LEVELS)[number];

/** Safe key for `levels.*` translation lookups. */
export function levelKey(level: string): Level {
  return LEVELS.find((value) => value === level) ?? "ssc";
}

/** English label, used by the (English-only) admin panel. */
export function levelLabel(level: string) {
  if (level === "hsc") return "HSC";
  if (level === "other") return "Other";
  return "SSC";
}
