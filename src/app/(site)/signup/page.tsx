import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, GraduationCap } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { getSession } from "@/lib/auth";
import { signupAction } from "@/lib/actions/auth";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("signup");
  return { title: t("metaTitle") };
}

type SearchParams = Promise<{
  next?: string | string[];
  error?: string | string[];
}>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const ERROR_KEYS = ["name", "email", "password", "match", "exists", "rate"] as const;

export default async function SignupPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await getSession();
  if (user) redirect(user.role === "admin" ? "/admin" : "/learn");

  const params = await searchParams;
  const next = single(params.next);
  const errorKey = single(params.error);
  const t = await getTranslations("signup");
  const error = (ERROR_KEYS as readonly string[]).includes(errorKey) ? t(`errors.${errorKey}`) : "";

  return (
    <div className="page flex min-h-[70vh] items-center justify-center py-20">
      <div className="reveal w-full max-w-sm">
        <div className="card relative overflow-hidden p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-24 h-48 w-48 rounded-full bg-accent/10 blur-[70px]"
          />
          <div className="relative">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-accent/35 bg-accent/[0.08] text-accent">
              <GraduationCap width={18} height={18} />
            </span>
            <h1 className="display mt-6 text-[27px] text-ink">{t("title")}</h1>
            <p className="mt-1.5 text-sm text-muted">{t("subtitle")}</p>

            {error ? <div className="notice notice-danger mt-5">{error}</div> : null}

            <form action={signupAction} className="mt-6 space-y-4">
              <input type="hidden" name="next" value={next} />
              <div>
                <label htmlFor="name" className="label">
                  {t("name")}
                </label>
                <input id="name" name="name" className="input" required autoComplete="name" autoFocus />
              </div>
              <div>
                <label htmlFor="email" className="label">
                  {t("email")}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="input"
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <label htmlFor="password" className="label">
                  {t("password")}
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="input"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
                <p className="mt-1.5 text-xs text-faint">{t("passwordHint")}</p>
              </div>
              <div>
                <label htmlFor="confirm" className="label">
                  {t("confirm")}
                </label>
                <input
                  id="confirm"
                  name="confirm"
                  type="password"
                  className="input"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>
              <SubmitButton className="btn btn-primary w-full" pendingLabel={t("pending")}>
                {t("submit")}
                <ArrowRight width={16} height={16} />
              </SubmitButton>
            </form>

            <p className="mt-6 border-t border-line pt-5 text-xs leading-relaxed text-faint">
              {t("haveAccount")}{" "}
              <Link href="/login" className="text-accent transition-colors hover:text-accent-soft">
                {t("signIn")}
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
