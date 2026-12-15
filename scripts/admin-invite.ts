import "dotenv/config";
import { adminId, newToken, tokenHash } from "../lib/admin-secrets";
import { getDb } from "../lib/db";

async function issueInvite() {
  const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
  const loopback = origin.protocol === "http:" && ["127.0.0.1", "localhost"].includes(origin.hostname);
  if (origin.username || origin.password || (origin.protocol !== "https:" && !loopback)) {
    throw new Error("Use an HTTPS admin origin or loopback for local development.");
  }
  const db = getDb();
  try {
    const token = newToken();
    const data = { tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) };
    await db.$transaction(async (tx) => {
      if (await tx.adminAccount.findUnique({ where: { id: adminId }, select: { id: true } })) {
        throw new Error("The owner admin account is already configured.");
      }
      await tx.adminSetup.upsert({ where: { id: adminId }, create: { id: adminId, ...data }, update: data });
    });
    const url = new URL("/admin/setup", origin);
    url.hash = token;
    console.log(url.href);
  } finally {
    await db.$disconnect();
  }
}

issueInvite().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
