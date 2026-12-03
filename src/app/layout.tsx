import type { Metadata } from "next";
import { Noto_Sans_Bengali } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { RevealObserver } from "@/components/reveal-observer";
import "./globals.css";

/**
 * Type is the platform's own: system-ui already ships optical sizing, tracking
 * tables and legibility tuning, so Latin text needs no webfont. Noto Sans
 * Bengali is loaded only for the glyphs the system stack cannot guarantee.
 */
const bengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-bengali",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");

  return {
    title: {
      default: t("title"),
      template: "%s · MarkUp",
    },
    description: t("description"),
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();

  return (
    // The inline script below adds `js` to <html> before hydration on purpose,
    // so the server markup and the live DOM cannot match by design.
    <html lang={locale} className={bengali.variable} suppressHydrationWarning>
      <body>
        {/* Before any paint: an explicit choice wins, otherwise the OS does. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var s=localStorage.getItem('markup-theme');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();",
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
        <RevealObserver />
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
