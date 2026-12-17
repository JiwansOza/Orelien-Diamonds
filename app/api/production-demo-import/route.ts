import { createCipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { getDb } from "@/lib/db";
import { seedCatalogue } from "@/prisma/seed-catalogue";

export const maxDuration = 60;

const importTokenHash = Buffer.from("0593937543ebb996043a0a6556b3b5aecc4e1f6b1e73e6ffeb44ff52751e2193", "hex");

export async function POST(request: Request) {
  if (process.env.VERCEL_ENV !== "production") return new Response(null, { status: 404 });

  const authorization = request.headers.get("authorization") ?? "";
  const credential = /^Bearer ([a-f0-9]{64})$/.exec(authorization)?.[1];
  if (!credential || !timingSafeEqual(createHash("sha256").update(credential).digest(), importTokenHash)) {
    return new Response(null, { status: 404 });
  }

  let stage = "client";
  try {
    const db = getDb();
    stage = "query";
    await db.$queryRaw`SELECT 1`;
    stage = "import";
    const imported = await seedCatalogue(db, true);
    return Response.json({ imported });
  } catch (error) {
    const failure = error as { name?: string; message?: string; code?: string };
    const iv = randomBytes(12);
    const key = createHash("sha256").update("orelien-import-diagnostics:").update(credential).digest();
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const detail = Buffer.concat([
      cipher.update(JSON.stringify({ stage, name: failure?.name, code: failure?.code, message: failure?.message }), "utf8"),
      cipher.final(),
    ]);
    return Response.json({ error: "Demo import failed.", diagnostics: Buffer.concat([iv, cipher.getAuthTag(), detail]).toString("base64") }, { status: 503 });
  }
}
