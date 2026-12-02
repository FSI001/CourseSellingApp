import { cache } from "react";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "./db";
import {
  contactMessages,
  courseResources,
  courses,
  enrollmentRequests,
  enrollments,
  files,
  lessonProgress,
  lessons,
  sections,
  settings,
  users,
} from "./db/schema";
import type { Course, EnrollmentRequest, FileRow, Lesson, Section } from "./db/schema";
import { mergeSettings, type SiteSettings } from "./settings";
import type { SessionUser } from "./auth";

export type CourseCard = {
  id: string;
  slug: string;
  title: string;
  titleBn: string;
  subtitle: string;
  subtitleBn: string;
  priceCents: number;
  level: string;
  durationMinutes: number;
  published: boolean;
  featured: boolean;
  coverFileId: string | null;
  coverMime: string | null;
  lessonCount: number;
  sectionCount: number;
  enrollmentCount: number;
};

const lessonCountSql = sql<number>`(
  select count(*)::int from lessons l
  join sections s on s.id = l.section_id
  where s.course_id = ${courses.id}
)`;

const sectionCountSql = sql<number>`(
  select count(*)::int from sections s where s.course_id = ${courses.id}
)`;

const enrollmentCountSql = sql<number>`(
  select count(*)::int from enrollments e
  where e.course_id = ${courses.id}
)`;

const lessonMinutesSql = sql<number>`(
  select coalesce(sum(l.duration_minutes), 0)::int from lessons l
  join sections s on s.id = l.section_id
  where s.course_id = ${courses.id}
)`;

function cardSelection() {
  return {
    id: courses.id,
    slug: courses.slug,
    title: courses.title,
    titleBn: courses.titleBn,
    subtitle: courses.subtitle,
    subtitleBn: courses.subtitleBn,
    priceCents: courses.priceCents,
    level: courses.level,
    durationMinutes: sql<number>`greatest(${courses.durationMinutes}, ${lessonMinutesSql})`,
    published: courses.published,
    featured: courses.featured,
    coverFileId: courses.coverFileId,
    coverMime: files.mimeType,
    lessonCount: lessonCountSql,
    sectionCount: sectionCountSql,
    enrollmentCount: enrollmentCountSql,
  };
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const db = getDb();
  const rows = await db.select({ key: settings.key, value: settings.value }).from(settings);
  return mergeSettings(rows);
});

export async function getPublishedCourses(): Promise<CourseCard[]> {
  const db = getDb();
  return db
    .select(cardSelection())
    .from(courses)
    .leftJoin(files, eq(files.id, courses.coverFileId))
    .where(eq(courses.published, true))
    .orderBy(desc(courses.featured), asc(courses.position), desc(courses.createdAt));
}

export async function getFeaturedCourses(limit = 3): Promise<CourseCard[]> {
  const db = getDb();
  return db
    .select(cardSelection())
    .from(courses)
    .leftJoin(files, eq(files.id, courses.coverFileId))
    .where(eq(courses.published, true))
    .orderBy(desc(courses.featured), asc(courses.position), desc(courses.createdAt))
    .limit(limit);
}

export async function getAllCourses(): Promise<CourseCard[]> {
  const db = getDb();
  return db
    .select(cardSelection())
    .from(courses)
    .leftJoin(files, eq(files.id, courses.coverFileId))
    .orderBy(desc(courses.createdAt));
}

export type CourseDetail = Course & {
  cover: FileRow | null;
  sections: (Section & { lessons: Lesson[] })[];
  resources: { id: string; title: string; fileId: string; name: string; mimeType: string; size: number }[];
};

export async function getCourseBySlug(slug: string, options: { includeUnpublished?: boolean } = {}) {
  const db = getDb();

  const [course] = await db
    .select()
    .from(courses)
    .where(
      options.includeUnpublished
        ? eq(courses.slug, slug)
        : and(eq(courses.slug, slug), eq(courses.published, true)),
    )
    .limit(1);

  if (!course) return null;
  return buildCourseDetail(course);
}

export async function getCourseById(id: string) {
  const db = getDb();
  const [course] = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
  if (!course) return null;
  return buildCourseDetail(course);
}

async function buildCourseDetail(course: Course): Promise<CourseDetail> {
  const db = getDb();

  const [cover] = course.coverFileId
    ? await db.select().from(files).where(eq(files.id, course.coverFileId)).limit(1)
    : [];

  const sectionRows = await db
    .select()
    .from(sections)
    .where(eq(sections.courseId, course.id))
    .orderBy(asc(sections.position), asc(sections.title));

  const lessonRows = sectionRows.length
    ? await db
        .select()
        .from(lessons)
        .where(
          sql`${lessons.sectionId} in (${sql.join(
            sectionRows.map((s) => sql`${s.id}`),
            sql`, `,
          )})`,
        )
        .orderBy(asc(lessons.position), asc(lessons.title))
    : [];

  const resourceRows = await db
    .select({
      id: courseResources.id,
      title: courseResources.title,
      fileId: courseResources.fileId,
      name: files.name,
      mimeType: files.mimeType,
      size: files.size,
    })
    .from(courseResources)
    .innerJoin(files, eq(files.id, courseResources.fileId))
    .where(eq(courseResources.courseId, course.id))
    .orderBy(asc(courseResources.position), asc(courseResources.title));

  const detail: CourseDetail = {
    ...course,
    cover: cover ?? null,
    sections: sectionRows.map((section) => ({
      ...section,
      lessons: lessonRows.filter((lesson) => lesson.sectionId === section.id),
    })),
    resources: resourceRows,
  };

  return detail;
}

export async function getEnrollment(userId: string, courseId: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(enrollments)
    .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)))
    .limit(1);
  return row ?? null;
}

export async function isEnrolled(userId: string, courseId: string) {
  return Boolean(await getEnrollment(userId, courseId));
}

export async function getEnrollmentRequest(userId: string, courseId: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(enrollmentRequests)
    .where(and(eq(enrollmentRequests.userId, userId), eq(enrollmentRequests.courseId, courseId)))
    .limit(1);
  return row ?? null;
}

export type EnrollmentRequestWithCourse = EnrollmentRequest & {
  userName: string;
  userEmail: string;
  courseTitle: string;
  courseSlug: string;
};

export async function getPendingEnrollmentRequests() {
  const db = getDb();
  return db
    .select({
      id: enrollmentRequests.id,
      userId: enrollmentRequests.userId,
      courseId: enrollmentRequests.courseId,
      message: enrollmentRequests.message,
      status: enrollmentRequests.status,
      createdAt: enrollmentRequests.createdAt,
      resolvedAt: enrollmentRequests.resolvedAt,
      resolvedBy: enrollmentRequests.resolvedBy,
      userName: users.name,
      userEmail: users.email,
      courseTitle: courses.title,
      courseSlug: courses.slug,
    })
    .from(enrollmentRequests)
    .innerJoin(users, eq(users.id, enrollmentRequests.userId))
    .innerJoin(courses, eq(courses.id, enrollmentRequests.courseId))
    .where(eq(enrollmentRequests.status, "pending"))
    .orderBy(asc(enrollmentRequests.createdAt), asc(enrollmentRequests.id));
}

export async function getStudentEnrollmentRequests(userId: string) {
  const db = getDb();
  return db
    .select({
      id: enrollmentRequests.id,
      userId: enrollmentRequests.userId,
      courseId: enrollmentRequests.courseId,
      message: enrollmentRequests.message,
      status: enrollmentRequests.status,
      createdAt: enrollmentRequests.createdAt,
      resolvedAt: enrollmentRequests.resolvedAt,
      resolvedBy: enrollmentRequests.resolvedBy,
      courseTitle: courses.title,
      courseSlug: courses.slug,
    })
    .from(enrollmentRequests)
    .innerJoin(courses, eq(courses.id, enrollmentRequests.courseId))
    .where(and(eq(enrollmentRequests.userId, userId), eq(enrollmentRequests.status, "pending")))
    .orderBy(desc(enrollmentRequests.createdAt));
}

export async function getPendingRequestCount() {
  const db = getDb();
  const [row] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(enrollmentRequests)
    .where(eq(enrollmentRequests.status, "pending"));
  return row?.value ?? 0;
}

export async function getEnrolledCourses(userId: string) {
  const db = getDb();
  return db
    .select(cardSelection())
    .from(enrollments)
    .innerJoin(courses, eq(courses.id, enrollments.courseId))
    .leftJoin(files, eq(files.id, courses.coverFileId))
    .where(eq(enrollments.userId, userId))
    .orderBy(desc(enrollments.createdAt));
}

export async function getCompletedLessonIds(userId: string, courseId: string) {
  const db = getDb();
  const rows = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .innerJoin(lessons, eq(lessons.id, lessonProgress.lessonId))
    .innerJoin(sections, eq(sections.id, lessons.sectionId))
    .where(and(eq(lessonProgress.userId, userId), eq(sections.courseId, courseId)));
  return new Set(rows.map((row) => row.lessonId));
}

export async function canViewLesson(
  user: SessionUser | null,
  courseId: string,
  lesson: Pick<Lesson, "isFree">,
) {
  if (lesson.isFree) return true;
  if (!user) return false;
  if (user.role === "admin") return true;
  return isEnrolled(user.id, courseId);
}

export async function getFileById(id: string) {
  const db = getDb();
  const [row] = await db.select().from(files).where(eq(files.id, id)).limit(1);
  return row ?? null;
}

/** Attachment metadata keyed by file id, for the curriculum editor. */
export async function getFilesByIds(ids: string[]): Promise<Record<string, FileRow>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return {};

  const db = getDb();
  const rows = await db.select().from(files).where(inArray(files.id, unique));
  return Object.fromEntries(rows.map((row) => [row.id, row]));
}

/** Lessons finished per course, for the progress bars. */
export async function getCompletedCounts(userId: string) {
  const db = getDb();
  const rows = await db
    .select({ courseId: sections.courseId, count: sql<number>`count(*)::int` })
    .from(lessonProgress)
    .innerJoin(lessons, eq(lessons.id, lessonProgress.lessonId))
    .innerJoin(sections, eq(sections.id, lessons.sectionId))
    .where(eq(lessonProgress.userId, userId))
    .groupBy(sections.courseId);

  return new Map(rows.map((row) => [row.courseId, row.count]));
}

export async function getStats() {
  const db = getDb();
  const [courseCount] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(courses)
    .where(eq(courses.published, true));
  const [lessonCount] = await db.select({ value: sql<number>`count(*)::int` }).from(lessons);
  const [studentCount] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(enrollments);

  return {
    courses: courseCount?.value ?? 0,
    lessons: lessonCount?.value ?? 0,
    enrollments: studentCount?.value ?? 0,
  };
}

export async function getAdminOverview() {
  const db = getDb();

  const [courseCount] = await db.select({ value: sql<number>`count(*)::int` }).from(courses);
  const [publishedCount] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(courses)
    .where(eq(courses.published, true));
  const [lessonCount] = await db.select({ value: sql<number>`count(*)::int` }).from(lessons);
  const [studentCount] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(users)
    .where(eq(users.role, "student"));
  const [unreadCount] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(contactMessages)
    .where(eq(contactMessages.isRead, false));
  const [enrollmentCount] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(enrollments);
  const [pendingRequestCount] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(enrollmentRequests)
    .where(eq(enrollmentRequests.status, "pending"));

  return {
    courses: courseCount?.value ?? 0,
    published: publishedCount?.value ?? 0,
    lessons: lessonCount?.value ?? 0,
    students: studentCount?.value ?? 0,
    unread: unreadCount?.value ?? 0,
    enrollments: enrollmentCount?.value ?? 0,
    pendingRequests: pendingRequestCount?.value ?? 0,
  };
}

export async function getRecentMessages(limit = 6) {
  const db = getDb();
  return db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt))
    .limit(limit);
}

export async function getAllMessages() {
  const db = getDb();
  return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
}

export async function getAllUsers() {
  const db = getDb();
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getAllEnrollments() {
  const db = getDb();
  return db
    .select({
      id: enrollments.id,
      userId: enrollments.userId,
      courseId: enrollments.courseId,
      courseTitle: courses.title,
      courseSlug: courses.slug,
      createdAt: enrollments.createdAt,
    })
    .from(enrollments)
    .innerJoin(courses, eq(courses.id, enrollments.courseId))
    .orderBy(desc(enrollments.createdAt));
}
