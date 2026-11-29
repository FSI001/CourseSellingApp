import { config } from "dotenv";
config({ path: ".env.local", quiet: true });
config({ quiet: true });

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createDbHandle } from "../src/lib/db/index";

async function main() {
  const handle = createDbHandle();
  console.log(`Database: ${handle.mode === "postgres" ? "DATABASE_URL" : ".data/pg (embedded)"}`);

  await handle.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  const directory = path.join(process.cwd(), "drizzle");
  const files = (await readdir(directory)).filter((file) => file.endsWith(".sql")).sort();

  const appliedRows = await handle.query<{ id: string }>("SELECT id FROM _migrations");
  const applied = new Set(appliedRows.map((row) => row.id));

  let count = 0;
  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = await readFile(path.join(directory, file), "utf8");
    await handle.exec(sql);
    await handle.query(`INSERT INTO _migrations (id) VALUES ('${file.replace(/'/g, "''")}')`);
    console.log(`  applied ${file}`);
    count += 1;
  }

  if (count === 0) console.log("  nothing to do, schema is up to date");

  await handle.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
