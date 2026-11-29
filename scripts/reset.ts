import { config } from "dotenv";
config({ path: ".env.local", quiet: true });
config({ quiet: true });

import { rm } from "node:fs/promises";
import path from "node:path";

async function main() {
  if (process.env.DATABASE_URL) {
    console.error(
      "DATABASE_URL is set, so this script will not touch your database.\n" +
        "Drop and recreate the database yourself, or clear DATABASE_URL to reset the embedded one.",
    );
    process.exit(1);
  }

  const data = path.join(process.cwd(), ".data");
  await rm(data, { recursive: true, force: true });
  console.log("Removed .data (embedded database and uploaded files).");
  console.log("Run `npm run setup` to recreate and reseed it.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
