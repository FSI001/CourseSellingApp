import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { users } from "./db/schema";

const COOKIE_NAME = "markup_session";
const SESSION_DAYS = 30;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "student";
};

function secretKey() {
  const value =
    process.env.AUTH_SECRET ??
    (process.env.NODE_ENV === "production" ? "" : "markup-development-secret");
  if (!value) {
    throw new Error("AUTH_SECRET is not set. Add it to the environment before starting in production.");
  }
  return new TextEncoder().encode(value);
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/**
 * Reads the signed cookie and confirms the account still exists, so deleting
 * a student ends their access immediately instead of after 30 days.
 */
export const getSession = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  let subject: string | undefined;
  let role: "admin" | "student" = "student";

  try {
    const { payload } = await jwtVerify(token, secretKey());
    subject = typeof payload.sub === "string" ? payload.sub : undefined;
    role = payload.role === "admin" ? "admin" : "student";
  } catch {
    return null;
  }

  if (!subject) return null;

  const db = getDb();
  const [row] = await db
    .select({ id: users.id, email: users.email, name: users.name, role: users.role })
    .from(users)
    .where(eq(users.id, subject))
    .limit(1);

  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role === "admin" ? "admin" : "student",
  };
});

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSession();
  if (!user || user.role !== "admin") {
    redirect("/login?next=/admin");
  }
  return user;
}

export async function requireUser(nextPath = "/learn"): Promise<SessionUser> {
  const user = await getSession();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

/**
 * Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD when the database
 * has no admin yet. Later password changes happen in Admin -> Settings.
 */
export async function ensureAdminSeeded() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;

  const db = getDb();
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "admin"))
    .limit(1);

  if (existing.length > 0) return;

  const passwordHash = await bcrypt.hash(password, 10);
  await db
    .insert(users)
    .values({ name: "Admin", email, passwordHash, role: "admin" })
    .onConflictDoNothing();
}

export async function verifyLogin(email: string, password: string): Promise<SessionUser | null> {
  await ensureAdminSeeded();

  const db = getDb();
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()))
    .limit(1);

  if (!user) return null;

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role === "admin" ? "admin" : "student",
  };
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}
