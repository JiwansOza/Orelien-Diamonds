import { getStorefrontSnapshot } from "@/lib/catalogue-server";

export async function GET() {
  const { database } = await getStorefrontSnapshot();
  return Response.json({ database }, { headers: { "Cache-Control": "no-store" } });
}
