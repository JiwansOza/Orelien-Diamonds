import "dotenv/config";
import { getDb } from "../lib/db";
import { demoProducts } from "./demo-catalogue";

async function seedCatalogue() {
  const db = getDb();
  try {
    await db.$transaction(async (transaction) => {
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
              quantity: product.id === "aurelia" && variant.shape === "Oval" && size === "60" ? 0 : 12,
            })),
            skipDuplicates: true,
          });
        }
      }
    });
    console.log("Demo catalogue, variants and inventory are seeded.");
  } finally {
    await db.$disconnect();
  }
}

seedCatalogue().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
