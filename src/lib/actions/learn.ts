"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { lessonProgress } from "@/lib/db/schema";

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function toggleLessonComplete(formData: FormData) {
  const user = await requireUser();
  const lessonId = field(formData, "lessonId");
  const courseSlug = field(formData, "courseSlug");
  const lessonUrl = field(formData, "lessonUrl");

  if (!lessonId || !courseSlug) redirect("/learn");

  const db = getDb();
  const [existing] = await db
    .select({ id: lessonProgress.id })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.lessonId, lessonId)))
    .limit(1);

  if (existing) {
    await db.delete(lessonProgress).where(eq(lessonProgress.id, existing.id));
  } else {
    await db.insert(lessonProgress).values({ userId: user.id, lessonId }).onConflictDoNothing();
  }

  redirect(lessonUrl || `/learn/${courseSlug}`);
}
