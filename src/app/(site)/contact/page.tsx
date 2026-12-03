import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, CheckCircle, Mail, MessageSquare } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { getSession } from "@/lib/auth";
import { getPublishedCourses, getSettings } from "@/lib/data";
import { submitContact } from "@/lib/actions/contact";
import { localized } from "@/i18n/content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contact");
  return { title: t("metaTitle"), description: t("metaDescription") };
}

type SearchParams = Promise<{
  course?: string | string[];
  sent?: string | string[];
  error?: string | string[];
  enrolled?: string | string[];
  enroll?: string | string[];
  requested?: string | string[];
}>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const ERROR_KEYS = ["name", "email", "message", "rate", "course"] as const;

export default async function ContactPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const selectedCourse = single(params.course);
  const sent = single(params.sent) === "1";
  const enrolled = single(params.enrolled) === "1";
  const requested = sent && !enrolled && single(params.requested) === "1";
  const errorKey = single(params.error);
  const hasError = (ERROR_KEYS as readonly string[]).includes(errorKey);

  const [user, settings, courses, t, locale] = await Promise.all([
    getSession(),
    getSettings(),
    getPublishedCourses(),
    getTranslations("contact"),
    getLocale(),
  ]);

  const error = hasError ? t(`errors.${errorKey}`) : "";
  const preselected = courses.find((course) => course.slug === selectedCourse);
  const preselectedTitle = preselected
    ? localized(locale, preselected.title, preselected.titleBn)
    : "";

  return (
    <div className="page py-16 sm:py-20">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <div>
          <div className="reveal">
            <p className="text-[13px] font-medium text-accent">{t("eyebrow")}</p>
            <h1 className="display mt-4 text-[clamp(2.1rem,4.4vw,3.2rem)] text-ink">
              {preselected ? t("titleWithCourse", { course: preselectedTitle }) : t("title")}
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              {preselected ? t("bodyWithCourse") : t("body")}
            </p>
          </div>

          {enrolled ? (
            <div className="notice notice-success mt-7">
              <CheckCircle width={18} height={18} className="mt-0.5 shrink-0" />
              <p>{t("alreadyEnrolled")}</p>
            </div>
          ) : sent ? (
            <div className="notice notice-success mt-7">
              <CheckCircle width={18} height={18} className="mt-0.5 shrink-0" />
              <p>
                {requested ? t("requestSent") : t("sent")}{" "}
                {requested ? (
                  <Link href="/learn" className="underline underline-offset-2">
                    {t("viewMyCourses")}
                  </Link>
                ) : (
                  <Link href="/courses" className="underline underline-offset-2">
                    {t("keepBrowsing")}
                  </Link>
                )}
                .
              </p>
            </div>
          ) : null}

          {error ? <div className="notice notice-danger mt-7">{error}</div> : null}

          <form action={submitContact} className="reveal card mt-8 space-y-5 p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">
                  {t("name")}
                </label>
                <input
                  id="name"
                  name="name"
                  className="input"
                  required
                  autoComplete="name"
                  defaultValue={user?.name}
                />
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
                  defaultValue={user?.email}
                />
              </div>
            </div>

            <div>
              <label htmlFor="course" className="label">
                {t("course")}
              </label>
              <select id="course" name="course" className="select" defaultValue={selectedCourse}>
                <option value="">{t("coursePlaceholder")}</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.slug}>
                    {localized(locale, course.title, course.titleBn)}
                  </option>
                ))}
              </select>
            </div>

            {user ? (
              <div className="rounded-xl bg-surface-2 p-4">
                <p className="text-xs text-faint">
                  {t("signedInAs", { email: user.email })}
                </p>
                {preselected ? (
                  <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm text-ink">
                    <input
                      type="checkbox"
                      name="requestEnrollment"
                      className="mt-0.5 h-4 w-4 accent-[color:var(--color-accent)]"
                      defaultChecked={Boolean(preselected) && single(params.enroll) === "1"}
                    />
                    <span>{t("requestLabel")}</span>
                  </label>
                ) : null}
                {preselected ? (
                  <p className="mt-2 text-xs leading-relaxed text-muted">{t("requestHelp")}</p>
                ) : null}
              </div>
            ) : null}

            <div>
              <label htmlFor="message" className="label">
                {t("message")}
              </label>
              <textarea
                id="message"
                name="message"
                className="textarea"
                required
                defaultValue={
                  preselected ? t("messageTemplate", { course: preselectedTitle }) : ""
                }
              />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <SubmitButton className="btn btn-primary" pendingLabel={t("sending")}>
                {t("submit")}
                <ArrowRight width={16} height={16} />
              </SubmitButton>
              <p className="text-xs text-faint">{t("privacy")}</p>
            </div>
          </form>
        </div>

        <aside className="reveal space-y-4">
          <div className="card p-6">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface-2 text-accent">
              <Mail width={17} height={17} />
            </span>
            <h2 className="mt-4 text-[17px] font-semibold tracking-[-0.01em] text-ink">
              {t("preferEmail")}
            </h2>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="mt-1.5 block break-all text-sm text-accent transition-colors hover:text-accent-soft"
            >
              {settings.contactEmail}
            </a>
            <p className="mt-3 text-xs leading-relaxed text-faint">{t("replies")}</p>
          </div>

          <div className="card p-6">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface-2 text-accent">
              <MessageSquare width={17} height={17} />
            </span>
            <h2 className="mt-4 text-[17px] font-semibold tracking-[-0.01em] text-ink">
              {t("howBuying")}
            </h2>
            <ol className="mt-4 space-y-3 text-xs leading-relaxed text-muted">
              <li className="flex gap-2.5">
                <span className="text-[13px] font-medium tabular-nums text-accent">01</span>
                <span>{t("steps.0")}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="text-[13px] font-medium tabular-nums text-accent">02</span>
                <span>{t("steps.1")}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="text-[13px] font-medium tabular-nums text-accent">03</span>
                <span>{t("steps.2")}</span>
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
