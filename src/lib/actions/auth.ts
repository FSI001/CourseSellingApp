"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSession, destroySession, hashPassword, verifyLogin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { rateLimited } from "@/lib/rate-limit";
import { sendSignupNotification } from "@/lib/mail";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function back(next: string, error: string) {
  const params = new URLSearchParams({ error });
  if (next && next.startsWith("/") && !next.startsWith("//")) params.set("next", next);
  const query = params.toString();
  return query ? `/signup?error=${error}&${query}` : `/signup?error=${error}`;
}

/**
 * Public sign-up. Creates a student account and signs the person in right
 * away; admin approval stays with course enrollment, not with the account.
 */
export async function signupAction(formData: FormData) {
  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const password = text(formData, "password");
  const confirm = text(formData, "confirm");
  const next = text(formData, "next");

  if (name.length < 2) redirect(back(next, "name"));
  if (!emailPattern.test(email)) redirect(back(next, "email"));
  if (password.length < 8) redirect(back(next, "password"));
  if (password !== confirm) redirect(back(next, "match"));
  if (password.length > 72) redirect(back(next, "password"));

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "local";
  if (rateLimited(`signup:${ip}`)) redirect(back(next, "rate"));

  const db = getDb();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) redirect(back(next, "exists"));

  const passwordHash = await hashPassword(password);
  const [created] = await db
    .insert(users)
    .values({ name, email, passwordHash, role: "student" })
    .returning({ id: users.id });

  try {
    await sendSignupNotification({ name, email });
  } catch (error) {
    console.error("Could not send signup email", error);
  }

  await createSession({
    id: created.id,
    email,
    name,
    role: "student",
  });

  redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/learn");
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");

  if (!email || !password) {
    redirect(`/login?error=missing${next ? `&next=${encodeURIComponent(next)}` : ""}`);
  }

  const user = await verifyLogin(email, password);

  if (!user) {
    redirect(`/login?error=invalid${next ? `&next=${encodeURIComponent(next)}` : ""}`);
  }

  await createSession(user);

  if (next && next.startsWith("/") && !next.startsWith("//")) {
    redirect(next);
  }

  redirect(user.role === "admin" ? "/admin" : "/learn");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
