import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "@/components/icons";

export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <div className="page flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-[12px] font-medium text-accent">404</p>
      <h1 className="display mt-3 text-[clamp(2rem,4vw,2.6rem)] text-ink">{t("title")}</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{t("body")}</p>
      <div className="mt-8 flex gap-2">
        <Link href="/courses" className="btn btn-primary">
          {t("browse")}
          <ArrowRight width={16} height={16} />
        </Link>
        <Link href="/" className="btn btn-outline">
          {t("home")}
        </Link>
      </div>
    </div>
  );
}
