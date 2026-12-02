"use server";

import { asc, eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { courseResources, courses, lessons, sections } from "@/lib/db/schema";
import { parseYouTubeId } from "@/lib/format";

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function numberField(formData: FormData, key: string) {
  const value = Number(field(formData, key) || "0");
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

function courseUrl(courseId: string, hash = "curriculum", query = "saved=1") {
  return `/admin/courses/${courseId}?${query}#${hash}`;
}

async function nextSectionPosition(courseId: string) {
  const db = getDb();
  const [row] = await db
    .select({ max: sql<number>`coalesce(max(${sections.position}), -1)::int` })
    .from(sections)
    .where(eq(sections.courseId, courseId));
  return (row?.max ?? -1) + 1;
}

async function nextLessonPosition(sectionId: string) {
  const db = getDb();
  const [row] = await db
    .select({ max: sql<number>`coalesce(max(${lessons.position}), -1)::int` })
    .from(lessons)
    .where(eq(lessons.sectionId, sectionId));
  return (row?.max ?? -1) + 1;
}

async function nextResourcePosition(courseId: string) {
  const db = getDb();
  const [row] = await db
    .select({ max: sql<number>`coalesce(max(${courseResources.position}), -1)::int` })
    .from(courseResources)
    .where(eq(courseResources.courseId, courseId));
  return (row?.max ?? -1) + 1;
}

export async function addSection(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const title = field(formData, "title");
  if (!courseId) redirect("/admin/courses");
  if (!title) redirect(courseUrl(courseId, "curriculum", "error=section-title"));

  const db = getDb();
  const position = await nextSectionPosition(courseId);
  await db.insert(sections).values({
    courseId,
    title,
    titleBn: field(formData, "title_bn"),
    position,
  });
  redirect(courseUrl(courseId));
}

export async function renameSection(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const sectionId = field(formData, "sectionId");
  const title = field(formData, "title");
  if (!courseId || !sectionId || !title) redirect(courseUrl(courseId));

  const db = getDb();
  await db
    .update(sections)
    .set({ title, titleBn: field(formData, "title_bn") })
    .where(eq(sections.id, sectionId));
  redirect(courseUrl(courseId));
}

export async function deleteSection(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const sectionId = field(formData, "sectionId");
  if (!courseId || !sectionId) redirect("/admin/courses");

  const db = getDb();
  await db.delete(sections).where(eq(sections.id, sectionId));
  redirect(courseUrl(courseId));
}

export async function moveSection(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const sectionId = field(formData, "sectionId");
  const direction = field(formData, "direction");
  if (!courseId || !sectionId) redirect("/admin/courses");

  const db = getDb();
  const rows = await db
    .select({ id: sections.id })
    .from(sections)
    .where(eq(sections.courseId, courseId))
    .orderBy(asc(sections.position), asc(sections.title));

  const index = rows.findIndex((row) => row.id === sectionId);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= rows.length) redirect(courseUrl(courseId));

  const order = rows.map((row) => row.id);
  [order[index], order[target]] = [order[target], order[index]];

  for (const [position, id] of order.entries()) {
    await db.update(sections).set({ position }).where(eq(sections.id, id));
  }

  redirect(courseUrl(courseId));
}

export async function addLesson(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const sectionId = field(formData, "sectionId");
  const title = field(formData, "title");
  if (!courseId || !sectionId) redirect("/admin/courses");
  if (!title) redirect(courseUrl(courseId, "curriculum", "error=lesson-title"));

  const videoInput = field(formData, "youtube");
  const youtubeId = videoInput ? parseYouTubeId(videoInput) : null;
  if (videoInput && !youtubeId) {
    redirect(courseUrl(courseId, "curriculum", "error=video"));
  }

  const db = getDb();
  const position = await nextLessonPosition(sectionId);
  await db.insert(lessons).values({
    sectionId,
    title,
    titleBn: field(formData, "title_bn"),
    description: field(formData, "description"),
    descriptionBn: field(formData, "description_bn"),
    youtubeId,
    fileId: field(formData, "fileId") || null,
    isFree: formData.get("isFree") === "on",
    durationMinutes: numberField(formData, "duration"),
    position,
  });

  redirect(courseUrl(courseId));
}

export async function updateLesson(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const lessonId = field(formData, "lessonId");
  const title = field(formData, "title");
  if (!courseId || !lessonId || !title) redirect(courseUrl(courseId));

  const videoInput = field(formData, "youtube");
  const youtubeId = videoInput ? parseYouTubeId(videoInput) : null;
  if (videoInput && !youtubeId) {
    redirect(courseUrl(courseId, "curriculum", "error=video"));
  }

  const db = getDb();
  await db
    .update(lessons)
    .set({
      title,
      titleBn: field(formData, "title_bn"),
      description: field(formData, "description"),
      descriptionBn: field(formData, "description_bn"),
      youtubeId,
      fileId: field(formData, "fileId") || null,
      isFree: formData.get("isFree") === "on",
      durationMinutes: numberField(formData, "duration"),
    })
    .where(eq(lessons.id, lessonId));

  redirect(courseUrl(courseId));
}

export async function deleteLesson(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const lessonId = field(formData, "lessonId");
  if (!courseId || !lessonId) redirect("/admin/courses");

  const db = getDb();
  await db.delete(lessons).where(eq(lessons.id, lessonId));
  redirect(courseUrl(courseId));
}

export async function moveLesson(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const sectionId = field(formData, "sectionId");
  const lessonId = field(formData, "lessonId");
  const direction = field(formData, "direction");
  if (!courseId || !sectionId || !lessonId) redirect("/admin/courses");

  const db = getDb();
  const rows = await db
    .select({ id: lessons.id })
    .from(lessons)
    .where(eq(lessons.sectionId, sectionId))
    .orderBy(asc(lessons.position), asc(lessons.title));

  const index = rows.findIndex((row) => row.id === lessonId);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= rows.length) redirect(courseUrl(courseId));

  const order = rows.map((row) => row.id);
  [order[index], order[target]] = [order[target], order[index]];

  for (const [position, id] of order.entries()) {
    await db.update(lessons).set({ position }).where(eq(lessons.id, id));
  }

  redirect(courseUrl(courseId));
}

export async function addResource(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const fileId = field(formData, "fileId");
  const title = field(formData, "title");
  if (!courseId) redirect("/admin/courses");
  if (!fileId) redirect(courseUrl(courseId, "files", "error=file"));

  const db = getDb();
  const position = await nextResourcePosition(courseId);
  await db.insert(courseResources).values({
    courseId,
    fileId,
    title: title || "Course file",
    position,
  });

  redirect(courseUrl(courseId, "files"));
}

export async function deleteResource(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  const resourceId = field(formData, "resourceId");
  if (!courseId || !resourceId) redirect("/admin/courses");

  const db = getDb();
  await db.delete(courseResources).where(eq(courseResources.id, resourceId));
  redirect(courseUrl(courseId, "files"));
}

export async function recalculateDuration(formData: FormData) {
  await requireAdmin();
  const courseId = field(formData, "courseId");
  if (!courseId) redirect("/admin/courses");

  const db = getDb();
  const [row] = await db
    .select({ total: sql<number>`coalesce(sum(${lessons.durationMinutes}), 0)::int` })
    .from(lessons)
    .innerJoin(sections, eq(sections.id, lessons.sectionId))
    .where(eq(sections.courseId, courseId));

  await db
    .update(courses)
    .set({ durationMinutes: row?.total ?? 0, updatedAt: new Date() })
    .where(eq(courses.id, courseId));

  redirect(courseUrl(courseId));
}
