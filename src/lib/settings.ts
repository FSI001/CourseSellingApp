export const DEFAULT_SETTINGS = {
  siteName: "MarkUp",
  tagline: "Practical courses, taught properly.",
  taglineBn: "কাজে লাগে এমন কোর্স, ঠিকভাবে শেখানো।",
  heroTitle: "Learn the skills you actually need.",
  heroTitleBn: "যে দক্ষতাগুলো সত্যিই দরকার, সেগুলো শিখুন।",
  heroSubtitle:
    "Short, focused courses with real projects, downloadable resources and lifetime access to every update.",
  heroSubtitleBn:
    "ছোট, গোছানো কোর্স — বাস্তব প্রজেক্ট, ডাউনলোডযোগ্য রিসোর্স আর প্রতিটি আপডেটে আজীবন অ্যাক্সেস।",
  contactEmail: "hello@markup.example",
  youtubeUrl: "",
  instagramUrl: "",
  linkedinUrl: "",
  xUrl: "",
  footerNote: "Every course is built by hand, one lesson at a time.",
  footerNoteBn: "প্রতিটি কোর্স হাতে গড়া, এক পাঠে এক ধাপ।",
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
