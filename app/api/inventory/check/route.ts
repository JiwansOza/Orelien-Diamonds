import { getDb } from "@/lib/db";
import { readSelection, variantSignature } from "@/lib/storefront";

export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null);
  if (!input || typeof input !== "object") return Response.json({ error: "Invalid inventory request." }, { status: 400 });
  const { size, quantity } = input as Record<string, unknown>;
  const selection = readSelection(input);
  const signature = selection && variantSignature(selection);
  if (!signature || typeof size !== "string" || typeof quantity !== "number" || !Number.isSafeInteger(quantity) || quantity < 1) {
    return Response.json({ error: "Invalid inventory request." }, { status: 400 });
  }

  try {
    const variant = await getDb().productVariant.findUnique({
      where: {
        productId_metal_shape_caratPoints: signature,
        active: true,
        product: { active: true },
      },
      select: {
        product: { select: { sizeLabel: true, sizeOptions: true } },
        inventory: { where: { size }, select: { quantity: true } },
      },
    });
    const allowedSize = variant && (variant.product.sizeLabel ? variant.product.sizeOptions.includes(size) : size === "");
    const available = Boolean(allowedSize && variant && (variant.inventory[0]?.quantity ?? 0) >= quantity);
    return Response.json({ available }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Inventory is temporarily unavailable." }, { status: 503 });
  }
}
