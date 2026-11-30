import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle, Mail, MessageSquare } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { getPublishedCourses, getSettings } from "@/lib/data";
import { submitContact } from "@/lib/actions/contact";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask about a course, or arrange to buy one.",
};

type SearchParams = Promise<{
  course?: string | string[];
  sent?: string | string[];
  error?: string | string[];
}>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const errors: Record<string, string> = {
  name: "Please tell me your name.",
  email: "That email address doesn't look right.",
  message: "Please write a little more so I can help.",
  rate: "That's a few messages in a row. Please wait a minute and try again.",
};

export default async function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const selectedCourse = single(params.course);
  const sent = single(params.sent) === "1";
  const error = errors[single(params.error)];

  const [settings, courses] = await Promise.all([getSettings(), getPublishedCourses()]);
  const preselected = courses.find((course) => course.slug === selectedCourse);

  return (
    <div className="page py-14 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <div>
          <span className="eyebrow">Contact</span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {preselected ? `Let's get you into ${preselected.title}` : "Ask me anything"}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            {preselected
              ? "Send this form and I'll reply with the payment details and set up your account. No card forms, no checkout page."
              : "Questions about a course, a bulk licence, or which one fits your goals? Write below and I'll answer personally."}
          </p>

          {sent ? (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-900/60 bg-emerald-950/30 p-4 text-sm text-emerald-200">
              <CheckCircle width={18} height={18} className="mt-0.5 shrink-0" />
              <p>
                Message sent. I usually reply within one working day.{" "}
                <Link href="/courses" className="underline underline-offset-2">
                  Keep browsing courses
                </Link>
                .
              </p>
            </div>
          ) : null}

          {error ? (
            <div className="mt-6 rounded-xl border border-red-900/60 bg-red-950/30 p-4 text-sm text-red-200">
              {error}
            </div>
          ) : null}

          <form action={submitContact} className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">
                  Your name
                </label>
                <input id="name" name="name" className="input" required autoComplete="name" />
              </div>
              <div>
                <label htmlFor="email" className="label">
                  Email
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
            </div>

            <div>
              <label htmlFor="course" className="label">
                Which course?
              </label>
              <select id="course" name="course" className="select" defaultValue={selectedCourse}>
                <option value="">Not sure yet / general question</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.slug}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="message" className="label">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                className="textarea"
                required
                defaultValue={
                  preselected
                    ? `Hi, I'd like to buy ${preselected.title}. Please send me the payment details.`
                    : ""
                }
              />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <SubmitButton className="btn btn-primary" pendingLabel="Sending message…">
                Send message
                <ArrowRight width={16} height={16} />
              </SubmitButton>
              <p className="text-xs text-faint">
                Your details are only used to reply to you.
              </p>
            </div>
          </form>
        </div>

        <aside className="space-y-4">
          <div className="card p-6">
            <Mail width={20} height={20} className="text-accent" />
            <h2 className="mt-4 text-sm font-semibold">Prefer email?</h2>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="mt-1 block break-all text-sm text-accent hover:underline"
            >
              {settings.contactEmail}
            </a>
            <p className="mt-3 text-xs leading-relaxed text-faint">
              Replies usually arrive within one working day.
            </p>
          </div>

          <div className="card p-6">
            <MessageSquare width={20} height={20} className="text-accent" />
            <h2 className="mt-4 text-sm font-semibold">How buying works</h2>
            <ol className="mt-3 space-y-3 text-xs leading-relaxed text-muted">
              <li>
                <span className="text-ink">1.</span> Send the form with the course you want.
              </li>
              <li>
                <span className="text-ink">2.</span> I reply with the price in Taka and how to pay.
              </li>
              <li>
                <span className="text-ink">3.</span> Your account is created and every lesson
                unlocks.
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
