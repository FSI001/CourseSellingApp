import path from "node:path";
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PgliteDatabase<typeof schema>;

export type DbHandle = {
  db: Db;
  /** Runs a multi-statement SQL string. Used by the migration script. */
  exec: (statement: string) => Promise<void>;
  /** Runs a single statement and returns its rows. */
  query: <T = Record<string, unknown>>(statement: string) => Promise<T[]>;
  close: () => Promise<void>;
  mode: "postgres" | "embedded";
};

function embeddedDirectory() {
  return process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pg");
}

/**
 * Opens a connection to the configured database.
 *
 * DATABASE_URL set   -> that Postgres (Neon, Supabase, a local server, ...)
 * DATABASE_URL empty -> an embedded Postgres in .data/pg, so the project runs
 *                       on a fresh machine with no database to install.
 */
export function createDbHandle(): DbHandle {
  const url = process.env.DATABASE_URL?.trim();

  if (url) {
    const client = postgres(url, {
      max: 1,
      prepare: false,
      idle_timeout: 20,
      connect_timeout: 15,
    });

    return {
      db: drizzlePostgres(client, { schema }) as unknown as Db,
      exec: async (statement) => {
        await client.unsafe(statement);
      },
      query: async <T,>(statement: string) => {
        const rows = await client.unsafe(statement);
        return rows as unknown as T[];
      },
      close: async () => {
        await client.end({ timeout: 5 });
      },
      mode: "postgres",
    };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL is not set. On Vercel the embedded database cannot persist, so a Postgres URL (Neon) is required.",
    );
  }

  const directory = embeddedDirectory();
  mkdirSync(directory, { recursive: true });
  const client = new PGlite(directory);

  return {
    db: drizzlePglite(client, { schema }),
    exec: async (statement) => {
      await client.exec(statement);
    },
    query: async <T,>(statement: string) => {
      const result = await client.query<T>(statement);
      return result.rows;
    },
    close: async () => {
      await client.close();
    },
    mode: "embedded",
  };
}

const globalForDb = globalThis as unknown as {
  __markupDb?: Db;
  __markupHandle?: DbHandle;
};

/** The shared connection for the running server. */
export function getDb(): Db {
  if (!globalForDb.__markupHandle) {
    globalForDb.__markupHandle = createDbHandle();
  }
  globalForDb.__markupDb = globalForDb.__markupHandle.db;
  return globalForDb.__markupDb;
}

export function getDbHandle(): DbHandle {
  getDb();
  return globalForDb.__markupHandle!;
}

export { schema };
