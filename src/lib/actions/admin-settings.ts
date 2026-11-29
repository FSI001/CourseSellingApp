"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { settings, users } from "@/lib/db/schema";
import { SETTING_KEYS, type SiteSettings } from "@/lib/settings";

export async function saveSettings(formData: FormData) {
  await requireAdmin();
  const db = getDb();

  for (const key of SETTING_KEYS) {
    const value = String(formData.get(key) ?? "").trim().slice(0, 2000);
    await db
      .insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({ target: settings.key, set: { value } });
  }

  redirect("/admin/settings?saved=1");
}

export async function changePassword(formData: FormData) {
  const admin = await requireAdmin();

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < 8) redirect("/admin/settings?error=short");
  if (next !== confirm) redirect("/admin/settings?error=mismatch");

  const db = getDb();
  const [row] = await db.select({ passwordHash: users.passwordHash }).from(users).where(eq(users.id, admin.id)).limit(1);
  if (!row) redirect("/admin/settings?error=missing");

  const matches = await bcrypt.compare(current, row.passwordHash);
  if (!matches) redirect("/admin/settings?error=current");

  const passwordHash = await bcrypt.hash(next, 10);
  await db.update(users).set({ passwordHash }).where(eq(users.id, admin.id));

  redirect("/admin/settings?changed=1");
}

export type { SiteSettings };
