import "dotenv/config";
import { getDb } from "../lib/db";
import { seedCatalogue } from "./seed-catalogue";

async function main() {
  const db = getDb();
  try {
    const seeded = await seedCatalogue(db, process.argv.includes("--if-empty"));
    console.log(seeded
      ? "Demo catalogue, variants and inventory are seeded."
      : "Catalogue already contains products. Demo import skipped.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
