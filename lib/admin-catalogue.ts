import "server-only";
import { revalidatePath } from "next/cache";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { Prisma } from "@/generated/prisma/client";

export class CatalogueInputError extends Error {}

export async function catalogueImages() {
  const files = await readdir(join(process.cwd(), "public", "images"), { withFileTypes: true });
  return files.filter((file) => file.isFile() && /\.(avif|jpe?g|png|webp)$/i.test(file.name))
    .map(({ name }) => "/images/" + name).sort();
}

export function readCatalogueText(form: FormData, key: string, label: string, max: number, required = true) {
  const raw = form.get(key);
  const value = typeof raw === "string" ? raw.trim() : "";
  if (required && !value) throw new CatalogueInputError(label + " is required.");
  if (value.length > max) throw new CatalogueInputError(label + " is too long.");
  return value;
}

function integer(value: string, label: string) {
  if (!/^\d{1,10}$/.test(value) || Number(value) > 2147483647) {
    throw new CatalogueInputError(label + " must be a non-negative whole number within range.");
  }
  return Number(value);
}

function hundredths(value: string, label: string) {
  const match = /^(\d{1,8})(?:\.(\d{1,2}))?$/.exec(value);
  if (!match) throw new CatalogueInputError(label + " must have at most two decimal places.");
  const amount = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  if (amount > 2147483647) throw new CatalogueInputError(label + " is too large.");
  return amount;
}

export async function parseProductImage(form: FormData) {
  const image = readCatalogueText(form, "image", "Product image", 300);
  if (!(await catalogueImages()).includes(image)) throw new CatalogueInputError("Choose an image from the catalogue library.");
  return { image, alt: readCatalogueText(form, "alt", "Image description", 220) };
}

export function parseProduct(form: FormData) {
  const category = readCatalogueText(form, "category", "Category", 110);
  const sizeOptions = [...new Set(readCatalogueText(form, "sizeOptions", "Size options", 1000, false)
    .split(/[\n,]+/).map((size) => size.trim()).filter(Boolean))];
  if (sizeOptions.some((size) => size.length > 40)) throw new CatalogueInputError("Each size must be 40 characters or fewer.");
  const sizeLabel = readCatalogueText(form, "sizeLabel", "Size label", 60, false);
  if (Boolean(sizeLabel) !== Boolean(sizeOptions.length)) throw new CatalogueInputError("Provide both a size label and sizes, or leave both fields empty.");

  return {
    name: readCatalogueText(form, "name", "Product name", 120),
    category,
    group: readCatalogueText(form, "group", "Jewellery type", 70),
    description: readCatalogueText(form, "description", "Description", 2000),
    seoTitle: readCatalogueText(form, "seoTitle", "Search title", 70, false) || null,
    seoDescription: readCatalogueText(form, "seoDescription", "Search description", 170, false) || null,
    sizeLabel: sizeLabel || null,
    sizeNote: readCatalogueText(form, "sizeNote", "Sizing note", 300, false) || null,
    sizeOptions,
    displayOrder: integer(readCatalogueText(form, "displayOrder", "Display order", 10), "Display order"),
    active: form.get("active") === "on",
    bespokeConcept: form.get("bespokeConcept") === "on",
  };
}

export function parseSlug(form: FormData) {
  const slug = readCatalogueText(form, "slug", "Product slug", 110).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new CatalogueInputError("Use letters, numbers and hyphens for the product slug.");
  return slug;
}

export function parseVariant(form: FormData) {
  const caratPoints = hundredths(readCatalogueText(form, "carat", "Total carat weight", 12), "Total carat weight");
  if (!caratPoints) throw new CatalogueInputError("Total carat weight must be greater than zero.");
  const stoneCountText = readCatalogueText(form, "stoneCount", "Stone count", 6, false);
  const stoneCount = stoneCountText ? integer(stoneCountText, "Stone count") : null;
  if (stoneCount === 0) throw new CatalogueInputError("Stone count must be greater than zero.");
  const report = readCatalogueText(form, "gradingReportUrl", "Grading report URL", 600, false);
  const reportUrl = report ? URL.parse(report) : null;
  if (report && (!reportUrl || reportUrl.protocol !== "https:" || reportUrl.username || reportUrl.password)) {
    throw new CatalogueInputError("Use an HTTPS grading report link.");
  }


  return {
    metal: readCatalogueText(form, "metal", "Metal", 80),
    shape: readCatalogueText(form, "shape", "Diamond shape", 80),
    caratPoints,
    stoneCount,
    gradingReportUrl: reportUrl?.href ?? null,
    measurements: readCatalogueText(form, "measurements", "Measurements", 100, false) || null,
    grade: readCatalogueText(form, "grade", "Grading details", 160, false) || null,
    leadTime: readCatalogueText(form, "leadTime", "Estimated lead time", 100, false) || null,
    madeToOrder: form.get("madeToOrder") === "on",
    priceInrMinor: hundredths(readCatalogueText(form, "priceInr", "INR price", 12), "INR price"),
    priceUsdMinor: hundredths(readCatalogueText(form, "priceUsd", "USD price", 12), "USD price"),
    priceGbpMinor: hundredths(readCatalogueText(form, "priceGbp", "GBP price", 12), "GBP price"),
    displayOrder: integer(readCatalogueText(form, "displayOrder", "Display order", 10), "Display order"),
    active: form.get("active") === "on",
  };
}

export function parseCategory(form: FormData) {
  const slug = parseSlug(form);
  if (slug === "custom-designs" || slug === "all" || slug === "custom") {
    throw new CatalogueInputError("Choose a different collection address.");
  }
  return {
    slug,
    label: readCatalogueText(form, "label", "Category label", 60),
    title: readCatalogueText(form, "title", "Page heading", 100),
    description: readCatalogueText(form, "description", "Description", 300),
    displayOrder: integer(readCatalogueText(form, "displayOrder", "Display order", 10), "Display order"),
    active: form.get("active") === "on",
  };
}

export function sizesFor(product: { sizeLabel: string | null; sizeOptions: string[] }) {
  return product.sizeLabel ? product.sizeOptions : [""];
}

export function parseStock(form: FormData, sizes: string[]) {
  return sizes.map((size, index) => ({ size, quantity: integer(readCatalogueText(form, `stock-${index}`, `Stock for ${size || "the variant"}`, 10), `Stock for ${size || "the variant"}`) }));
}

export function checkRevision(form: FormData, field: string, timestamp: Date) {
  if (form.get(field) !== timestamp.toISOString()) {
    throw new CatalogueInputError("This record changed while you were editing. Reload the page and try again.");
  }
}

export async function lockProduct(tx: Prisma.TransactionClient, productId: string) {
  const found = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Product" WHERE "id" = ${productId} FOR UPDATE`;
  if (!found.length) throw new CatalogueInputError("This product could not be found.");
  return tx.product.findUniqueOrThrow({ where: { id: productId } });
}

export function catalogueError(error: unknown, conflict: string) {
  if (error instanceof CatalogueInputError) return { error: error.message };
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { error: conflict };
  console.error("Admin catalogue write failed.", error instanceof Error ? error.name : typeof error);
  return { error: "Changes could not be saved. Try again." };
}

export function refreshCatalogue(slug: string) {
  revalidatePath("/");
  revalidatePath("/collections");
  revalidatePath("/collections/[category]", "page");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/bag");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/activity");
}
