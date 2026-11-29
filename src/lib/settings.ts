export const DEFAULT_SETTINGS = {
  siteName: "MarkUp",
  tagline: "Practical courses, taught properly.",
  heroTitle: "Learn the skills you actually need.",
  heroSubtitle:
    "Short, focused courses with real projects, downloadable resources and lifetime access to every update.",
  contactEmail: "hello@markup.example",
  youtubeUrl: "",
  instagramUrl: "",
  linkedinUrl: "",
  xUrl: "",
  footerNote: "Every course is built by hand, one lesson at a time.",
} as const;

export type SiteSettings = { -readonly [K in keyof typeof DEFAULT_SETTINGS]: string };

export function mergeSettings(rows: { key: string; value: string }[]): SiteSettings {
  const settings: SiteSettings = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (row.key in settings && row.value.trim().length > 0) {
      settings[row.key as keyof SiteSettings] = row.value;
    }
  }
  return settings;
}

export const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as (keyof SiteSettings)[];
