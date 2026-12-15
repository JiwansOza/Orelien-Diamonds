import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import type { Product, Variant } from "./catalog";
import { photoSource, productPhotoList } from "./product-photos";
import { getDb } from "./db";

export const getCatalogue = cache(async (): Promise<Product[]> => {
  await connection();
  const rows = await getDb().product.findMany({
    where: { active: true, variants: { some: { active: true } } },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    include: {
      photos: productPhotoList,
      variants: {
        where: { active: true },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        include: { inventory: { where: { quantity: { gt: 0 } }, select: { size: true } } },
      },
    },
  });

  return rows.flatMap((row) => {
    const [first, ...rest] = row.variants.map((variant): Variant => ({
      metal: variant.metal,
      shape: variant.shape,
      carat: variant.caratPoints / 100,
      price: { INR: variant.priceInrMinor / 100, USD: variant.priceUsdMinor / 100, GBP: variant.priceGbpMinor / 100 },
      availableSizes: variant.inventory.map(({ size }) => size).filter((size) => row.sizeLabel ? row.sizeOptions.includes(size) : size === ""),
    }));
    if (!first) return [];
    const photos = row.photos.map((photo) => ({ image: photoSource(photo), alt: photo.alt }));
    return [{
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: row.category,
      group: row.group,
      image: photos[0]?.image ?? row.image,
      alt: photos[0]?.alt ?? row.alt,
      photos,
      description: row.description,
      bespokeConcept: row.bespokeConcept,
      sizes: row.sizeLabel ? { label: row.sizeLabel, note: row.sizeNote ?? "", values: row.sizeOptions } : undefined,
      variants: [first, ...rest],
    }];
  });
});
