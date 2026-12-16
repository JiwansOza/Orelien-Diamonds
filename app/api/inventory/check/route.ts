import { getDb } from "@/lib/db";
import { getStorefrontSnapshot } from "@/lib/catalogue-server";
import { demoStock } from "@/prisma/demo-catalogue";
import { readSelection, resolveSelection, variantSignature } from "@/lib/storefront";

export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null);
  if (!input || typeof input !== "object") return Response.json({ error: "Invalid inventory request." }, { status: 400 });
  const { size, quantity } = input as Record<string, unknown>;
  const selection = readSelection(input);
  const signature = selection && variantSignature(selection);
  if (!selection || !signature || typeof size !== "string" || typeof quantity !== "number" || !Number.isSafeInteger(quantity) || quantity < 1) {
    return Response.json({ error: "Invalid inventory request." }, { status: 400 });
  }

  try {
    const { products, database } = await getStorefrontSnapshot();
    if (database !== "connected") {
      const item = resolveSelection(selection, products);
      const available = Boolean(item && item.variant.availableSizes.includes(size)
        && demoStock(item.product.id, item.variant.shape, size) >= quantity);
      return Response.json({ available }, { headers: { "Cache-Control": "no-store" } });
    }

    const variant = await getDb().productVariant.findUnique({
      where: {
        productId_metal_shape_caratPoints: signature,
        active: true,
        product: { active: true, archivedAt: null, categoryRecord: { active: true } },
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
