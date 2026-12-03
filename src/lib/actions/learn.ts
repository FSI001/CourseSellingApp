"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { courses, enrollments, lessonProgress, lessons, sections } from "@/lib/db/schema";

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function toggleLessonComplete(formData: FormData) {
  const user = await requireUser();
  const lessonId = field(formData, "lessonId");

  if (!lessonId) redirect("/learn");

  const db = getDb();
  const [lesson] = await db
    .select({
      id: lessons.id,
      isFree: lessons.isFree,
      courseId: courses.id,
      courseSlug: courses.slug,
    })
    .from(lessons)
    .innerJoin(sections, eq(sections.id, lessons.sectionId))
    .innerJoin(courses, eq(courses.id, sections.courseId))
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lesson) redirect("/learn");

  const lessonUrl = `/learn/${lesson.courseSlug}/${lesson.id}`;

  // Progress only belongs to lessons the learner may actually open.
  if (!lesson.isFree && user.role !== "admin") {
    const [enrolled] = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(and(eq(enrollments.userId, user.id), eq(enrollments.courseId, lesson.courseId)))
      .limit(1);

    if (!enrolled) redirect(`/courses/${lesson.courseSlug}`);
  }

  const [existing] = await db
    .select({ id: lessonProgress.id })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.lessonId, lesson.id)))
    .limit(1);

  if (existing) {
    await db.delete(lessonProgress).where(eq(lessonProgress.id, existing.id));
  } else {
    await db.insert(lessonProgress).values({ userId: user.id, lessonId: lesson.id }).onConflictDoNothing();
  }

  redirect(lessonUrl);
}
