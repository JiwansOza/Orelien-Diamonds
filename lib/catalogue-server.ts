import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { categories, type Collection, type Product, type Variant } from "./catalog";
import { photoSource, productPhotoList } from "./product-photos";
import { getDb, hasDatabase } from "./db";
import { demoProducts, demoStock } from "@/prisma/demo-catalogue";

export const getCollections = cache(async (): Promise<readonly Collection[]> => {
  await connection();
  if (!hasDatabase()) return categories;
  const active = await getDb().catalogueCategory.findMany({
    where: { active: true },
    select: { id: true, slug: true, label: true, title: true, description: true },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
  });
  return [categories[0], categories[1], ...active];
});

export const getStorefrontContent = cache(async () => {
  await connection();
  return hasDatabase() ? getDb().storefrontContent.findUnique({ where: { id: "storefront" } }) : null;
});

export const getCatalogue = cache(async (): Promise<Product[]> => {
  await connection();
  if (!hasDatabase()) {
    return demoProducts.map(({ variants, ...product }) => {
      function withDemoSizes(variant: Omit<Variant, "availableSizes">): Variant {
        const sizes = product.sizes?.values ?? [""];
        return { ...variant, availableSizes: sizes.filter((size) => demoStock(product.id, variant.shape, size) > 0) };
      }
      const [first, ...rest] = variants;
      return { ...product, variants: [withDemoSizes(first), ...rest.map(withDemoSizes)] };
    });
  }

  const rows = await getDb().product.findMany({
    where: { active: true, archivedAt: null, categoryRecord: { active: true }, variants: { some: { active: true } } },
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
      stoneCount: variant.stoneCount,
      measurements: variant.measurements,
      grade: variant.grade,
      gradingReportUrl: variant.gradingReportUrl,
      leadTime: variant.leadTime,
      madeToOrder: variant.madeToOrder,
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
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      bespokeConcept: row.bespokeConcept,
      sizes: row.sizeLabel ? { label: row.sizeLabel, note: row.sizeNote ?? "", values: row.sizeOptions } : undefined,
      variants: [first, ...rest],
    }];
  });
});
