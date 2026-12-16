import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { categories, type Collection, type Product, type Variant } from "./catalog";
import { photoSource, productPhotoList } from "./product-photos";
import { getDb, hasDatabase } from "./db";
import { demoProducts, demoStock } from "@/prisma/demo-catalogue";

type DatabaseIssue = "authentication" | "connection" | "schema" | "tls-certificate" | "tls-hostname" | "tls" | "access" | "runtime";

function databaseIssue(error: unknown): DatabaseIssue {
  const failure = error as { code?: string; message?: string; cause?: { code?: string } } | null;
  const code = failure?.code ?? failure?.cause?.code;
  const message = failure?.message ?? "";
  if (code === "P1000" || code === "28P01" || /password authentication failed|tenant or user not found/i.test(message)) return "authentication";
  if (/hostname.*(?:certificate|altnames)|ERR_TLS_CERT_ALTNAME_INVALID/i.test(message)) return "tls-hostname";
  if (/self.signed certificate|unable to verify|unable to get.*issuer certificate|certificate has expired/i.test(message)) return "tls-certificate";
  if (code === "P1011" || /certificate|SSL connection/i.test(message)) return "tls";
  if (code === "P2021" || code === "P2022" || code === "42P01" || code === "42703") return "schema";
  if (code === "P1010" || code === "42501" || /permission denied/i.test(message)) return "access";
  if (code === "P1001" || code === "P1002" || code === "P1017" || /^E(?:CONN|HOST|NET|TIMED)/.test(code ?? "") || /connection timeout|can't reach database|connection terminated/i.test(message)) return "connection";
  return "runtime";
}

function demoCatalogue(): Product[] {
  return demoProducts.map(({ variants, ...product }) => {
    function withDemoSizes(variant: Omit<Variant, "availableSizes">): Variant {
      const sizes = product.sizes?.values ?? [""];
      return { ...variant, availableSizes: sizes.filter((size) => demoStock(product.id, variant.shape, size) > 0) };
    }
    const [first, ...rest] = variants;
    return { ...product, variants: [withDemoSizes(first), ...rest.map(withDemoSizes)] };
  });
}

async function loadProducts(db: ReturnType<typeof getDb>): Promise<Product[]> {
  const rows = await db.product.findMany({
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
}

function demoSnapshot(issue: DatabaseIssue | "unconfigured") {
  return { products: demoCatalogue(), collections: categories as readonly Collection[], content: null, database: issue };
}

export const getStorefrontSnapshot = cache(async () => {
  await connection();
  if (!hasDatabase()) return demoSnapshot("unconfigured");

  try {
    const db = getDb();
    const [products, active, content] = await Promise.all([
      loadProducts(db),
      db.catalogueCategory.findMany({
        where: { active: true },
        select: { id: true, slug: true, label: true, title: true, description: true },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      }),
      db.storefrontContent.findUnique({ where: { id: "storefront" } }),
    ]);
    return { products, collections: [categories[0], categories[1], ...active] as readonly Collection[], content, database: "connected" as const };
  } catch (error) {
    const issue = databaseIssue(error);
    console.error("Orelien storefront database unavailable.", { issue });
    return demoSnapshot(issue);
  }
});

export async function getCatalogue() {
  return (await getStorefrontSnapshot()).products;
}

export async function getCollections() {
  return (await getStorefrontSnapshot()).collections;
}

export async function getStorefrontContent() {
  return (await getStorefrontSnapshot()).content;
}
