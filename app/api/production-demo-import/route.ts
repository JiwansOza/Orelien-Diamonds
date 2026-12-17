import { createHash, timingSafeEqual } from "node:crypto";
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

  try {
    const imported = await seedCatalogue(getDb(), true);
    return Response.json({ imported });
  } catch (error) {
    console.error("Orelien demo import failed.", { code: (error as { code?: string })?.code });
    return Response.json({ error: "Demo import failed." }, { status: 503 });
  }
}
