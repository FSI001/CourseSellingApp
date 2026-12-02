"use server";

import { and, eq, ne } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { courses } from "@/lib/db/schema";
import { LEVELS, slugify } from "@/lib/format";

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function checked(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

async function uniqueSlug(desired: string, excludeId?: string) {
  const db = getDb();
  const base = slugify(desired) || "course";
  let candidate = base;
  let counter = 2;

  for (;;) {
    const rows = await db
      .select({ id: courses.id })
      .from(courses)
      .where(
        excludeId
          ? and(eq(courses.slug, candidate), ne(courses.id, excludeId))
          : eq(courses.slug, candidate),
      )
      .limit(1);

    if (rows.length === 0) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export async function saveCourse(formData: FormData) {
  await requireAdmin();

  const id = field(formData, "id");
  const title = field(formData, "title");

  if (title.length < 3) {
    redirect(id ? `/admin/courses/${id}?error=title` : "/admin/courses/new?error=title");
  }

  const slug = await uniqueSlug(field(formData, "slug") || title, id || undefined);
  const price = Math.max(0, Math.round(Number(field(formData, "price") || "0") * 100));
  const duration = Math.max(0, Math.round(Number(field(formData, "duration") || "0")));
  const levelValue = field(formData, "level");
  const level = LEVELS.find((value) => value === levelValue) ?? "ssc";

  const highlights = field(formData, "highlights")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12);

  const highlightsBn = field(formData, "highlights_bn")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12);

  const coverFileId = field(formData, "coverFileId");
  const values = {
    title,
    titleBn: field(formData, "title_bn"),
    slug,
    subtitle: field(formData, "subtitle"),
    subtitleBn: field(formData, "subtitle_bn"),
    description: field(formData, "description"),
    descriptionBn: field(formData, "description_bn"),
    highlights,
    highlightsBn,
    level,
    priceCents: Number.isFinite(price) ? price : 0,
    durationMinutes: Number.isFinite(duration) ? duration : 0,
    published: checked(formData, "published"),
    featured: checked(formData, "featured"),
    coverFileId: coverFileId || null,
    updatedAt: new Date(),
  };

  const db = getDb();

  if (id) {
    await db.update(courses).set(values).where(eq(courses.id, id));
    redirect(`/admin/courses/${id}?saved=1`);
  }

  const [created] = await db.insert(courses).values(values).returning({ id: courses.id });
  redirect(`/admin/courses/${created.id}?created=1`);
}

export async function deleteCourse(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!id) redirect("/admin/courses");

  const db = getDb();
  await db.delete(courses).where(eq(courses.id, id));
  redirect("/admin/courses?deleted=1");
}

export async function togglePublished(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!id) redirect("/admin/courses");

  const db = getDb();
  const [course] = await db
    .select({ published: courses.published })
    .from(courses)
    .where(eq(courses.id, id))
    .limit(1);

  if (!course) redirect("/admin/courses");

  await db
    .update(courses)
    .set({ published: !course.published, updatedAt: new Date() })
    .where(eq(courses.id, id));

  redirect("/admin/courses");
}
