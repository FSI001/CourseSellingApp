import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Everything the platform stores. The SQL in drizzle/*.sql is the source of
 * truth per migration; change the table definitions here and add the SQL.
 */

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("student"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const files = pgTable("files", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Original filename, shown to people. */
  name: text("name").notNull(),
  /** Path inside the storage backend (local folder or blob pathname). */
  storageKey: text("storage_key").notNull(),
  /** Absolute URL when stored on Vercel Blob, null for local storage. */
  url: text("url"),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const courses = pgTable(
  "courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    titleBn: text("title_bn").notNull().default(""),
    subtitle: text("subtitle").notNull().default(""),
    subtitleBn: text("subtitle_bn").notNull().default(""),
    description: text("description").notNull().default(""),
    descriptionBn: text("description_bn").notNull().default(""),
    highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
    highlightsBn: jsonb("highlights_bn").$type<string[]>().notNull().default([]),
    coverFileId: uuid("cover_file_id").references(() => files.id, { onDelete: "set null" }),
    priceCents: integer("price_cents").notNull().default(0),
    level: text("level").notNull().default("ssc"),
    durationMinutes: integer("duration_minutes").notNull().default(0),
    published: boolean("published").notNull().default(false),
    featured: boolean("featured").notNull().default(false),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("courses_slug_key").on(table.slug)],
);

export const sections = pgTable("sections", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  titleBn: text("title_bn").notNull().default(""),
  position: integer("position").notNull().default(0),
});

export const lessons = pgTable("lessons", {
  id: uuid("id").primaryKey().defaultRandom(),
  sectionId: uuid("section_id")
    .notNull()
    .references(() => sections.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  titleBn: text("title_bn").notNull().default(""),
  description: text("description").notNull().default(""),
  descriptionBn: text("description_bn").notNull().default(""),
  /** YouTube video id for unlisted videos. */
  youtubeId: text("youtube_id"),
  /** Optional file attached to the lesson (PDF, DOCX, ...). */
  fileId: uuid("file_id").references(() => files.id, { onDelete: "set null" }),
  /** Free lessons can be watched by anyone, signed in or not. */
  isFree: boolean("is_free").notNull().default(false),
  durationMinutes: integer("duration_minutes").notNull().default(0),
  position: integer("position").notNull().default(0),
});

export const courseResources = pgTable("course_resources", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  fileId: uuid("file_id")
    .notNull()
    .references(() => files.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  position: integer("position").notNull().default(0),
});

export const enrollments = pgTable(
  "enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("enrollments_user_course_key").on(table.userId, table.courseId)],
);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("lesson_progress_user_lesson_key").on(table.userId, table.lessonId)],
);

export const enrollmentRequests = pgTable(
  "enrollment_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    /** Note the student wrote with the request, copied from the contact form. */
    message: text("message").notNull().default(""),
    /** pending, approved or declined. */
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    resolvedBy: uuid("resolved_by").references(() => users.id, { onDelete: "set null" }),
  },
  (table) => [
    uniqueIndex("enrollment_requests_user_course_key").on(table.userId, table.courseId),
  ],
);

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Set when the message is sent by a signed-in student. */
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  courseSlug: text("course_slug"),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export type User = typeof users.$inferSelect;
export type EnrollmentRequest = typeof enrollmentRequests.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Section = typeof sections.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type CourseResource = typeof courseResources.$inferSelect;
export type FileRow = typeof files.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
