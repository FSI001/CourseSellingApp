"use server";

import bcrypt from "bcryptjs";
import { and, eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { enrollmentRequests, enrollments, users } from "@/lib/db/schema";

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function createStudent(formData: FormData) {
  await requireAdmin();

  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  const courseId = field(formData, "courseId");

  if (!emailPattern.test(email)) redirect("/admin/students?error=email");
  if (password.length < 8) redirect("/admin/students?error=password");

  const db = getDb();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) redirect("/admin/students?error=exists");

  const passwordHash = await bcrypt.hash(password, 10);
  const [created] = await db
    .insert(users)
    .values({
      name: name || email.split("@")[0],
      email,
      passwordHash,
      role: "student",
    })
    .returning({ id: users.id });

  if (courseId) {
    await db
      .insert(enrollments)
      .values({ userId: created.id, courseId })
      .onConflictDoNothing();
  }

  redirect("/admin/students?created=1");
}

export async function resetStudentPassword(formData: FormData) {
  const admin = await requireAdmin();
  const userId = field(formData, "userId");
  const password = field(formData, "password");

  if (!userId) redirect("/admin/students");
  if (password.length < 8) redirect("/admin/students?error=password");

  const db = getDb();
  const [target] = await db.select({ role: users.role }).from(users).where(eq(users.id, userId)).limit(1);
  if (!target) redirect("/admin/students?error=missing");
  if (target.role === "admin" && userId !== admin.id) {
    redirect("/admin/students?error=admin-password");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));

  redirect("/admin/students?updated=1");
}

export async function deleteUser(formData: FormData) {
  const admin = await requireAdmin();
  const userId = field(formData, "userId");

  if (!userId) redirect("/admin/students");
  if (userId === admin.id) redirect("/admin/students?error=self");

  const db = getDb();
  const [target] = await db.select({ role: users.role }).from(users).where(eq(users.id, userId)).limit(1);
  if (!target) redirect("/admin/students?error=missing");

  if (target.role === "admin") {
    const [row] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.role, "admin"));
    if ((row?.count ?? 0) <= 1) redirect("/admin/students?error=last-admin");
  }

  await db.delete(users).where(eq(users.id, userId));
  redirect("/admin/students?deleted=1");
}

export async function enrollStudent(formData: FormData) {
  const admin = await requireAdmin();
  const userId = field(formData, "userId");
  const courseId = field(formData, "courseId");
  if (!userId || !courseId) redirect("/admin/students");

  const db = getDb();
  const [enrollment] = await db
    .insert(enrollments)
    .values({ userId, courseId })
    .onConflictDoNothing()
    .returning({ id: enrollments.id });
  if (enrollment) {
    await db
      .update(enrollmentRequests)
      .set({ status: "approved", resolvedAt: new Date(), resolvedBy: admin.id })
      .where(
        and(
          eq(enrollmentRequests.userId, userId),
          eq(enrollmentRequests.courseId, courseId),
          eq(enrollmentRequests.status, "pending"),
        ),
      );
  }

  redirect("/admin/students?enrolled=1");
}

export async function approveEnrollmentRequest(formData: FormData) {
  const admin = await requireAdmin();
  const id = field(formData, "id");
  if (!id) redirect("/admin/students");

  const db = getDb();
  const [request] = await db
    .select()
    .from(enrollmentRequests)
    .where(eq(enrollmentRequests.id, id))
    .limit(1);
  if (!request || request.status !== "pending") redirect("/admin/students");

  await db
    .insert(enrollments)
    .values({ userId: request.userId, courseId: request.courseId })
    .onConflictDoNothing();

  await db
    .update(enrollmentRequests)
    .set({ status: "approved", resolvedAt: new Date(), resolvedBy: admin.id })
    .where(eq(enrollmentRequests.id, id));

  redirect("/admin/students?approved=1");
}

export async function declineEnrollmentRequest(formData: FormData) {
  const admin = await requireAdmin();
  const id = field(formData, "id");
  if (!id) redirect("/admin/students");

  const db = getDb();
  const [request] = await db
    .select({ id: enrollmentRequests.id })
    .from(enrollmentRequests)
    .where(eq(enrollmentRequests.id, id))
    .limit(1);
  if (!request) redirect("/admin/students");

  await db
    .update(enrollmentRequests)
    .set({ status: "declined", resolvedAt: new Date(), resolvedBy: admin.id })
    .where(eq(enrollmentRequests.id, id));

  redirect("/admin/students?declined=1");
}

export async function removeEnrollment(formData: FormData) {
  await requireAdmin();
  const enrollmentId = field(formData, "enrollmentId");
  if (!enrollmentId) redirect("/admin/students");

  const db = getDb();
  await db.delete(enrollments).where(eq(enrollments.id, enrollmentId));
  redirect("/admin/students?unenrolled=1");
}

export async function createAdmin(formData: FormData) {
  await requireAdmin();
  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");

  if (!emailPattern.test(email)) redirect("/admin/students?error=email");
  if (password.length < 8) redirect("/admin/students?error=password");

  const db = getDb();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) redirect("/admin/students?error=exists");

  const passwordHash = await bcrypt.hash(password, 10);
  await db.insert(users).values({
    name: name || "Admin",
    email,
    passwordHash,
    role: "admin",
  });

  redirect("/admin/students?created=1");
}

export async function findEnrollment(formData: FormData) {
  await requireAdmin();
  const userId = field(formData, "userId");
  const courseId = field(formData, "courseId");
  const db = getDb();
  const [row] = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)))
    .limit(1);
  return row?.id ?? null;
}
