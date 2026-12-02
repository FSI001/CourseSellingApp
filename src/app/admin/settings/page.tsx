import { AdminFlash } from "@/components/admin/flash";
import { SubmitButton } from "@/components/submit-button";
import { changePassword, saveSettings } from "@/lib/actions/admin-settings";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { mailConfigured } from "@/lib/mail";
import type { SiteSettings } from "@/lib/settings";
import { blobAccess, storageMode } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Settings",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

type Field = {
  key: keyof SiteSettings;
  label: string;
  placeholder?: string;
  hint?: string;
  textarea?: boolean;
  bangla?: boolean;
};

const siteFields: Field[] = [
  { key: "siteName", label: "Site name", placeholder: "MarkUp" },
  { key: "tagline", label: "Tagline", placeholder: "Practical courses, taught properly." },
  {
    key: "taglineBn",
    label: "Tagline (Bangla)",
    bangla: true,
    placeholder: "কাজে লাগে এমন কোর্স, ঠিকভাবে শেখানো",
  },
  {
    key: "heroTitle",
    label: "Home hero title",
    placeholder: "Learn the skills you actually need.",
  },
  {
    key: "heroTitleBn",
    label: "Home hero title (Bangla)",
    bangla: true,
    placeholder: "যে দক্ষতাগুলো সত্যিই দরকার, সেগুলো শিখুন।",
  },
  {
    key: "heroSubtitle",
    label: "Home hero text",
    textarea: true,
    placeholder: "One or two sentences about what you teach.",
  },
  {
    key: "heroSubtitleBn",
    label: "Home hero text (Bangla)",
    textarea: true,
    bangla: true,
    placeholder: "আপনি কী শেখান, তা এক-দুই বাক্যে লিখুন।",
  },
  {
    key: "footerNote",
    label: "Footer note",
    placeholder: "Every course is built by hand, one lesson at a time.",
  },
  {
    key: "footerNoteBn",
    label: "Footer note (Bangla)",
    bangla: true,
    placeholder: "প্রতিটি কোর্স হাতে গড়া, এক পাঠে এক ধাপ।",
  },
];

const contactFields: Field[] = [
  {
    key: "contactEmail",
    label: "Contact email",
    placeholder: "hello@example.com",
    hint: "Shown on the contact page and used as the reply address.",
  },
];

const socialFields: Field[] = [
  { key: "youtubeUrl", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { key: "instagramUrl", label: "Instagram", placeholder: "https://instagram.com/you" },
  { key: "linkedinUrl", label: "LinkedIn", placeholder: "https://linkedin.com/in/you" },
  { key: "xUrl", label: "X", placeholder: "https://x.com/you" },
];

const passwordErrors: Record<string, string> = {
  short: "The new password needs at least 8 characters.",
  mismatch: "The two new passwords don't match.",
  current: "Your current password is not correct.",
  missing: "That account no longer exists.",
};

export default async function AdminSettingsPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const [settings, user] = await Promise.all([getSettings(), getSession()]);

  const saved = single(query.saved) === "1";
  const changed = single(query.changed) === "1";
  const error = passwordErrors[single(query.error)];

  const environment = [
    {
      label: "Database",
      value: process.env.DATABASE_URL ? "Postgres (DATABASE_URL)" : "Embedded PGlite in .data/pg",
    },
    {
      label: "Course files",
      value:
        storageMode() === "blob"
          ? `Vercel Blob · ${blobAccess()} access`
          : "Local disk in .data/uploads",
    },
    {
      label: "Contact email",
      value: mailConfigured() ? "SMTP notifications on" : "Saved to the inbox only",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted">
          The words on the public site, plus your account password.
        </p>
      </div>

      {saved ? <AdminFlash>Settings saved.</AdminFlash> : null}
      {changed ? <AdminFlash>Password changed.</AdminFlash> : null}
      {error ? <AdminFlash tone="error">{error}</AdminFlash> : null}

      <form action={saveSettings} className="mt-6 space-y-6">
        <section className="card p-6">
          <h2 className="text-sm font-semibold">Site</h2>
          <p className="mt-1 text-xs text-faint">
            Leave a field empty to fall back to the built-in wording.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {siteFields.map((field) => (
              <div key={field.key} className={field.textarea ? "sm:col-span-2" : undefined}>
                <label htmlFor={field.key} className="label">
                  {field.label}
                </label>
                {field.textarea ? (
                  <textarea
                    id={field.key}
                    name={field.key}
                    lang={field.bangla ? "bn" : undefined}
                    className="textarea min-h-24"
                    placeholder={field.placeholder}
                    defaultValue={settings[field.key]}
                  />
                ) : (
                  <input
                    id={field.key}
                    name={field.key}
                    lang={field.bangla ? "bn" : undefined}
                    className="input"
                    placeholder={field.placeholder}
                    defaultValue={settings[field.key]}
                  />
                )}
                {field.hint ? <p className="mt-1.5 text-xs text-faint">{field.hint}</p> : null}
              </div>
            ))}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-sm font-semibold">Contact</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {contactFields.map((field) => (
              <div key={field.key}>
                <label htmlFor={field.key} className="label">
                  {field.label}
                </label>
                <input
                  id={field.key}
                  name={field.key}
                  type="email"
                  className="input"
                  placeholder={field.placeholder}
                  defaultValue={settings[field.key]}
                />
                {field.hint ? <p className="mt-1.5 text-xs text-faint">{field.hint}</p> : null}
              </div>
            ))}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-sm font-semibold">Social links</h2>
          <p className="mt-1 text-xs text-faint">
            Empty links are hidden from the footer.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {socialFields.map((field) => (
              <div key={field.key}>
                <label htmlFor={field.key} className="label">
                  {field.label}
                </label>
                <input
                  id={field.key}
                  name={field.key}
                  className="input"
                  placeholder={field.placeholder}
                  defaultValue={settings[field.key]}
                />
              </div>
            ))}
          </div>
        </section>

        <div className="flex justify-end">
          <SubmitButton className="btn btn-primary" pendingLabel="Saving settings…">
            Save settings
          </SubmitButton>
        </div>
      </form>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-sm font-semibold">Your account</h2>
          <p className="mt-1 text-xs text-faint">
            Signed in as {user?.email}. Changing the password signs nothing out.
          </p>

          <form action={changePassword} className="mt-4 space-y-3">
            <div>
              <label htmlFor="current" className="label">
                Current password
              </label>
              <input
                id="current"
                name="current"
                type="password"
                className="input"
                required
                autoComplete="current-password"
              />
            </div>
            <div>
              <label htmlFor="next" className="label">
                New password
              </label>
              <input
                id="next"
                name="next"
                type="password"
                className="input"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
            <div>
              <label htmlFor="confirm" className="label">
                Repeat the new password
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
            <SubmitButton className="btn btn-outline" pendingLabel="Changing password…">
              Change password
            </SubmitButton>
          </form>
        </section>

        <section className="card p-6">
          <h2 className="text-sm font-semibold">Where things are stored</h2>
          <dl className="mt-4 space-y-3">
            {environment.map((item) => (
              <div key={item.label}>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">
                  {item.label}
                </dt>
                <dd className="mt-0.5 text-sm text-muted">{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 border-t border-line pt-4 text-[11px] leading-relaxed text-faint">
            Switch these from the environment variables in your hosting dashboard. Changing
            storage or database settings needs a redeploy.
          </p>
        </section>
      </div>
    </div>
  );
}
