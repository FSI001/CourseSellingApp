"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function toggleMessageRead(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!id) redirect("/admin/messages");

  const db = getDb();
  const [row] = await db
    .select({ isRead: contactMessages.isRead })
    .from(contactMessages)
    .where(eq(contactMessages.id, id))
    .limit(1);

  if (!row) redirect("/admin/messages");

  await db.update(contactMessages).set({ isRead: !row.isRead }).where(eq(contactMessages.id, id));
  redirect("/admin/messages");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!id) redirect("/admin/messages");

  const db = getDb();
  await db.delete(contactMessages).where(eq(contactMessages.id, id));
  redirect("/admin/messages?deleted=1");
}

export async function markAllRead() {
  await requireAdmin();
  const db = getDb();
  await db.update(contactMessages).set({ isRead: true });
  redirect("/admin/messages");
}
