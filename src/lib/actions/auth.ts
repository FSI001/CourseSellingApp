"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession, verifyLogin } from "@/lib/auth";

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
