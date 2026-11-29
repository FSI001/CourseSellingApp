import { and, eq } from "drizzle-orm";
import { getDb } from "./db";
import { courseResources, courses, enrollments, lessons, sections } from "./db/schema";
import type { SessionUser } from "./auth";

/**
 * Decides who may download an uploaded file.
 *
 * Public: course covers, and material attached to a lesson marked free.
 * Signed in + enrolled: everything else in that course.
 * Admin: everything.
 */
export async function canAccessFile(fileId: string, user: SessionUser | null): Promise<boolean> {
  const db = getDb();

  const [asCover] = await db
    .select({ id: courses.id })
    .from(courses)
    .where(eq(courses.coverFileId, fileId))
    .limit(1);
  if (asCover) return true;

  const [asFreeLesson] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .where(and(eq(lessons.fileId, fileId), eq(lessons.isFree, true)))
    .limit(1);
  if (asFreeLesson) return true;

  if (!user) return false;
  if (user.role === "admin") return true;

  const [viaLesson] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .innerJoin(sections, eq(sections.id, lessons.sectionId))
    .innerJoin(enrollments, eq(enrollments.courseId, sections.courseId))
    .where(and(eq(lessons.fileId, fileId), eq(enrollments.userId, user.id)))
    .limit(1);
  if (viaLesson) return true;

  const [viaResource] = await db
    .select({ id: courseResources.id })
    .from(courseResources)
    .innerJoin(enrollments, eq(enrollments.courseId, courseResources.courseId))
    .where(and(eq(courseResources.fileId, fileId), eq(enrollments.userId, user.id)))
    .limit(1);

  return Boolean(viaResource);
}
