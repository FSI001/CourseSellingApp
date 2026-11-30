import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Lock } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { getSession } from "@/lib/auth";
import { loginAction } from "@/lib/actions/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
};

type SearchParams = Promise<{
  next?: string | string[];
  error?: string | string[];
}>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const messages: Record<string, string> = {
  invalid: "That email and password don't match an account.",
  missing: "Enter your email and password.",
};

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await getSession();
  if (user) redirect(user.role === "admin" ? "/admin" : "/learn");

  const params = await searchParams;
  const next = single(params.next);
  const error = messages[single(params.error)];

  return (
    <div className="page flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-sm">
        <div className="card p-7">
          <span className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface-2 text-accent">
            <Lock width={18} height={18} />
          </span>
          <h1 className="mt-5 text-xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-1.5 text-sm text-muted">
            Use the email and password you were given when you bought a course.
          </p>

          {error ? (
            <div className="mt-5 rounded-lg border border-red-900/60 bg-red-950/30 px-3 py-2.5 text-xs text-red-200">
              {error}
            </div>
          ) : null}

          <form action={loginAction} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={next} />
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
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="input"
                required
                autoComplete="current-password"
              />
            </div>
            <SubmitButton className="btn btn-primary w-full" pendingLabel="Signing in…">
              Sign in
              <ArrowRight width={16} height={16} />
            </SubmitButton>
          </form>

          <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-faint">
            No account yet?{" "}
            <Link href="/contact" className="text-accent hover:underline">
              Send a message
            </Link>{" "}
            and you&apos;ll get one after your purchase.
          </p>
        </div>
      </div>
    </div>
  );
}
