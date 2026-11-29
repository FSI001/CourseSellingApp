import { config } from "dotenv";
config({ path: ".env.local", quiet: true });
config({ quiet: true });

import bcrypt from "bcryptjs";
import { getDb } from "../src/lib/db/index";
import { courses, lessons, sections, settings, users } from "../src/lib/db/schema";
import { DEFAULT_SETTINGS } from "../src/lib/settings";

const DEMO_VIDEO = "aqz-KE-bpKQ";

type SeedCourse = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  level: "beginner" | "intermediate" | "advanced";
  priceCents: number;
  featured: boolean;
  position: number;
  sections: {
    title: string;
    lessons: { title: string; description?: string; minutes: number; free?: boolean }[];
  }[];
};

const seedCourses: SeedCourse[] = [
  {
    slug: "design-systems-from-scratch",
    title: "Design Systems from Scratch",
    subtitle: "Build a token-driven component library that survives real products.",
    description:
      "Most design systems die the moment a second product needs them. This course builds one the other way around: tokens first, components second, documentation last.\n\nWe start from a blank repository and end with a published package your team can install. Every decision is explained with the trade-off behind it, including the ones that did not work.\n\nYou will need a basic understanding of HTML, CSS and a component framework. The course uses React, but the patterns carry over.",
    highlights: [
      "Design tokens that work in Figma and in code",
      "A component API that survives redesigns",
      "Accessible primitives without a heavy dependency",
      "A release process your team can actually follow",
      "Documentation that stays up to date",
      "Migration path for an existing product",
    ],
    level: "intermediate",
    priceCents: 490000,
    featured: true,
    position: 1,
    sections: [
      {
        title: "Foundations",
        lessons: [
          { title: "Why most design systems fail", minutes: 11, free: true, description: "The three failure modes I see over and over, and what to do instead." },
          { title: "Setting up the repository", minutes: 14 },
          { title: "Tokens, primitives and themes", minutes: 22 },
        ],
      },
      {
        title: "Building the components",
        lessons: [
          { title: "Buttons and states", minutes: 19 },
          { title: "Form controls that behave", minutes: 26 },
          { title: "Dialogs, menus and focus", minutes: 24 },
          { title: "Layout primitives", minutes: 17 },
        ],
      },
      {
        title: "Shipping and maintaining",
        lessons: [
          { title: "Versioning without fear", minutes: 15 },
          { title: "Documentation that gets read", minutes: 13 },
          { title: "Adopting it in a live product", minutes: 21 },
        ],
      },
    ],
  },
  {
    slug: "practical-javascript",
    title: "Practical JavaScript for Beginners",
    subtitle: "From your first variable to a working app, without the theory detour.",
    description:
      "A course for people who have never written code, or who tried once and got lost in jargon.\n\nWe write real, small programs from lesson one. No pseudocode, no whiteboard algorithms. By the end you will have built a working app that talks to an API and saves your data.\n\nThe first lesson is free, so you can see whether the pace suits you before buying.",
    highlights: [
      "Read and write JavaScript confidently",
      "Understand the DOM without memorising APIs",
      "Handle real data from an API",
      "Debug instead of guessing",
      "Build and deploy a small app",
    ],
    level: "beginner",
    priceCents: 290000,
    featured: true,
    position: 2,
    sections: [
      {
        title: "Getting started",
        lessons: [
          { title: "What JavaScript actually does", minutes: 9, free: true, description: "A tour of where your code runs and why it matters." },
          { title: "Values, variables and types", minutes: 18 },
          { title: "Making decisions and repeating work", minutes: 21 },
        ],
      },
      {
        title: "Working with the page",
        lessons: [
          { title: "Finding and changing elements", minutes: 16 },
          { title: "Events and user input", minutes: 20 },
          { title: "Building a small interactive app", minutes: 28 },
        ],
      },
      {
        title: "Fetching data",
        lessons: [
          { title: "Promises without the headache", minutes: 22 },
          { title: "Reading an API response", minutes: 19 },
          { title: "Saving data and handling errors", minutes: 24 },
        ],
      },
    ],
  },
  {
    slug: "ship-your-first-saas",
    title: "Ship Your First SaaS",
    subtitle: "Auth, billing and the boring parts that decide whether you launch.",
    description:
      "This is not a course about picking a name and buying a domain. It is about the parts of a product that are easy to postpone and expensive to skip: accounts, payments, permissions, and support.\n\nWe take a working prototype and turn it into something you can charge for, with a deployment you can sleep through.",
    highlights: [
      "Authentication that does not leak sessions",
      "A pricing page and a checkout you can explain",
      "Webhooks, retries and idempotency",
      "Onboarding that reduces support email",
      "A deploy process with rollbacks",
    ],
    level: "advanced",
    priceCents: 690000,
    featured: true,
    position: 3,
    sections: [
      {
        title: "Before you write code",
        lessons: [
          { title: "What people actually pay for", minutes: 12, free: true, description: "Choosing a wedge narrow enough to win." },
          { title: "The smallest product that is honest", minutes: 15 },
        ],
      },
      {
        title: "The core product",
        lessons: [
          { title: "Accounts and sessions", minutes: 25 },
          { title: "Permissions and teams", minutes: 23 },
          { title: "Billing and plans", minutes: 27 },
          { title: "Handling failed payments", minutes: 18 },
        ],
      },
      {
        title: "Launch",
        lessons: [
          { title: "Onboarding and first value", minutes: 16 },
          { title: "Support without a team", minutes: 14 },
          { title: "Deploy, monitor, roll back", minutes: 22 },
        ],
      },
    ],
  },
];

async function main() {
  const db = getDb();

  const existing = await db.select({ id: courses.id }).from(courses).limit(1);
  if (existing.length > 0) {
    console.log("Courses already exist, skipping the demo content.");
  } else {
    for (const seed of seedCourses) {
      const [course] = await db
        .insert(courses)
        .values({
          slug: seed.slug,
          title: seed.title,
          subtitle: seed.subtitle,
          description: seed.description,
          highlights: seed.highlights,
          level: seed.level,
          priceCents: seed.priceCents,
          featured: seed.featured,
          position: seed.position,
          published: true,
          durationMinutes: 0,
        })
        .returning();

      for (const [sectionIndex, section] of seed.sections.entries()) {
        const [row] = await db
          .insert(sections)
          .values({ courseId: course.id, title: section.title, position: sectionIndex })
          .returning();

        await db.insert(lessons).values(
          section.lessons.map((lesson, lessonIndex) => ({
            sectionId: row.id,
            title: lesson.title,
            description: lesson.description ?? "",
            youtubeId: DEMO_VIDEO,
            isFree: Boolean(lesson.free),
            durationMinutes: lesson.minutes,
            position: lessonIndex,
          })),
        );
      }

      console.log(`  course: ${seed.title}`);
    }
  }

  const settingsRows = await db.select({ key: settings.key }).from(settings);
  const known = new Set(settingsRows.map((row) => row.key));
  const missing = Object.entries(DEFAULT_SETTINGS).filter(([key]) => !known.has(key));
  if (missing.length > 0) {
    await db
      .insert(settings)
      .values(missing.map(([key, value]) => ({ key, value })))
      .onConflictDoNothing();
    console.log(`  settings: ${missing.length} defaults added`);
  }

  const adminRows = await db.select({ id: users.id }).from(users).limit(1);
  if (adminRows.length === 0) {
    const email = (process.env.ADMIN_EMAIL ?? "admin@markup.local").toLowerCase();
    const password = process.env.ADMIN_PASSWORD ?? "changeme123";
    const passwordHash = await bcrypt.hash(password, 10);
    await db.insert(users).values({ name: "Admin", email, passwordHash, role: "admin" });
    console.log(`  admin: ${email} (password: ${password})`);
    console.log("  change the password in Admin -> Settings after signing in.");
  }

  console.log("Seed finished.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
