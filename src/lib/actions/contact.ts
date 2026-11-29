"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { contactMessages, courses } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sendContactNotification } from "@/lib/mail";

const recent = new Map<string, number[]>();

function rateLimited(key: string, limit = 3, windowMs = 60_000) {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((time) => now - time < windowMs);
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 500) {
    for (const [entry, times] of recent) {
      if (times.every((time) => now - time > windowMs)) recent.delete(entry);
    }
  }
  return hits.length > limit;
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function submitContact(formData: FormData) {
  const name = text(formData, "name");
  const email = text(formData, "email");
  const courseSlug = text(formData, "course");
  const message = text(formData, "message");

  const back = (state: string) => {
    const params = new URLSearchParams({ error: state });
    if (courseSlug) params.set("course", courseSlug);
    return `/contact?${params.toString()}`;
  };

  if (name.length < 2) redirect(back("name"));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect(back("email"));
  if (message.length < 10) redirect(back("message"));

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "local";

  if (rateLimited(`contact:${ip}`)) {
    redirect(back("rate"));
  }

  let courseTitle: string | null = null;
  if (courseSlug) {
    const db = getDb();
    const [course] = await db
      .select({ title: courses.title })
      .from(courses)
      .where(eq(courses.slug, courseSlug))
      .limit(1);
    courseTitle = course?.title ?? null;
  }

  const db = getDb();
  await db.insert(contactMessages).values({
    name: name.slice(0, 120),
    email: email.slice(0, 200),
    courseSlug: courseSlug ? courseSlug.slice(0, 120) : null,
    message: message.slice(0, 5000),
  });

  try {
    await sendContactNotification({
      name,
      email,
      courseTitle,
      message,
    });
  } catch (error) {
    console.error("Could not send contact email", error);
  }

  redirect("/contact?sent=1");
}
