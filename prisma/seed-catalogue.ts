import { getDb } from "../lib/db";
import { demoProducts, demoStock } from "./demo-catalogue";

export async function seedCatalogue(db: ReturnType<typeof getDb>, onlyIfEmpty = false) {
  return db.$transaction(async (transaction) => {
    if (onlyIfEmpty) {
      // Block concurrent catalogue imports until the empty check and insert commit.
      await transaction.$executeRaw`LOCK TABLE "Product" IN SHARE ROW EXCLUSIVE MODE`;
      const existing = await transaction.product.findFirst({ select: { id: true } });
      if (existing) return false;
    }
    for (const [displayOrder, { variants, sizes, ...product }] of demoProducts.entries()) {
      const stored = await transaction.product.upsert({
        where: { id: product.id },
        update: {},
        create: {
          ...product,
          displayOrder,
          sizeLabel: sizes?.label,
          sizeNote: sizes?.note,
          sizeOptions: sizes?.values ? [...sizes.values] : [],
        },
      });
      for (const [displayOrder, variant] of variants.entries()) {
        const caratPoints = Math.round(variant.carat * 100);
        const signature = { productId: stored.id, metal: variant.metal, shape: variant.shape, caratPoints };
        const storedVariant = await transaction.productVariant.upsert({
          where: { productId_metal_shape_caratPoints: signature },
          update: {},
          create: {
            ...signature,
            displayOrder,
            priceInrMinor: variant.price.INR * 100,
            priceUsdMinor: variant.price.USD * 100,
            priceGbpMinor: variant.price.GBP * 100,
          },
        });
        await transaction.variantInventory.createMany({
          data: (stored.sizeLabel ? stored.sizeOptions : [""]).map((size) => ({
            variantId: storedVariant.id,
            size,
            quantity: demoStock(product.id, variant.shape, size),
          })),
          skipDuplicates: true,
        });
      }
    }
    return true;
  }, { timeout: 30_000 });
}
