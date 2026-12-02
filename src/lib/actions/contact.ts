"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { contactMessages, courses, enrollmentRequests, enrollments } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { rateLimited } from "@/lib/rate-limit";
import { getSession } from "@/lib/auth";
import { sendContactNotification } from "@/lib/mail";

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

  const db = getDb();
  const [course] = await db
    .select({ id: courses.id, title: courses.title })
    .from(courses)
    .where(eq(courses.slug, courseSlug))
    .limit(1);
  const courseTitle = course?.title ?? null;

  const user = await getSession();
  const wantsRequest = user?.role === "student" && formData.get("requestEnrollment") === "on";
  const requestedCourse = wantsRequest && Boolean(course);

  if (requestedCourse && wantsRequest && !course) {
    redirect(back("course"));
  }

  if (requestedCourse && user && course) {
    const [enrollment] = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(and(eq(enrollments.userId, user.id), eq(enrollments.courseId, course.id)))
      .limit(1);
    if (enrollment) {
      await db.insert(contactMessages).values({
        userId: user.id,
        name: name.slice(0, 120),
        email: email.slice(0, 200),
        courseSlug: courseSlug.slice(0, 120),
        message: message.slice(0, 5000),
      });
      redirect("/contact?sent=1&enrolled=1");
    }
  }

  await db.insert(contactMessages).values({
    userId: user?.id ?? null,
    name: name.slice(0, 120),
    email: email.slice(0, 200),
    courseSlug: courseSlug ? courseSlug.slice(0, 120) : null,
    message: message.slice(0, 5000),
  });

  if (requestedCourse && user && course) {
    const existing = await db
      .select()
      .from(enrollmentRequests)
      .where(and(eq(enrollmentRequests.userId, user.id), eq(enrollmentRequests.courseId, course.id)))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(enrollmentRequests).values({
        userId: user.id,
        courseId: course.id,
        message: message.slice(0, 2000),
        status: "pending",
      });
    } else if (existing[0].status === "declined") {
      await db
        .update(enrollmentRequests)
        .set({
          status: "pending",
          message: message.slice(0, 2000),
          createdAt: new Date(),
          resolvedAt: null,
          resolvedBy: null,
        })
        .where(eq(enrollmentRequests.id, existing[0].id));
    }
  }

  try {
    await sendContactNotification({
      name,
      email,
      courseTitle,
      message,
      enrollmentRequest: requestedCourse,
    });
  } catch (error) {
    console.error("Could not send contact email", error);
  }

  redirect(requestedCourse ? "/contact?sent=1&requested=1" : "/contact?sent=1");
}
