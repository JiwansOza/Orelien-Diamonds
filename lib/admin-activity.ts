import "server-only";
import type { AdminAuditEvent, AdminAuditKind, Prisma, Product, ProductVariant } from "@/generated/prisma/client";
import { categories, formatCarat } from "./catalog";

export const activityLabels: Record<AdminAuditKind, string> = {
  PRODUCT_CREATED: "Product added",
  PRODUCT_UPDATED: "Product edited",
  PRODUCT_AVAILABILITY_UPDATED: "Product archived or restored",
  CATEGORY_UPDATED: "Category updated",
  STOREFRONT_CONTENT_UPDATED: "Storefront content updated",
  PRODUCT_PHOTOS_UPDATED: "Product photos updated",
  VARIANT_CREATED: "Variant added",
  VARIANT_UPDATED: "Variant edited",
  STOCK_UPDATED: "Stock updated",
  ENQUIRY_STATUS_UPDATED: "Enquiry status updated",
};

type Value = string | number | boolean | null;
type Fields = Record<string, Value>;
type Change = { field: string; before: Value; after: Value };

type EventTarget = Pick<AdminAuditEvent, "administratorId" | "kind" | "entityId" | "label"> & { productId?: string };

export async function recordAdminActivity(tx: Prisma.TransactionClient, target: EventTarget, before: Fields, after: Fields) {
  const changes: Change[] = Object.entries(after).flatMap(([field, value]) => {
    const previous = before[field] ?? null;
    return previous === value ? [] : [{ field, before: previous, after: value }];
  });
  if (changes.length) await tx.adminAuditEvent.create({ data: { ...target, changes } });
}

export function productAuditFields(product: Product): Fields {
  return {
    Name: product.name,
    "Product slug": product.slug,
    Category: categories.find(({ id }) => id === product.category)?.label ?? product.category,
    "Jewellery type": product.group,
    Description: product.description,
    "Search title": product.seoTitle,
    "Search description": product.seoDescription,
    Image: product.image,
    "Image description": product.alt,
    "Size label": product.sizeLabel,
    Sizes: product.sizeOptions.length ? product.sizeOptions.join(", ") : null,
    "Sizing note": product.sizeNote,
    "Display order": product.displayOrder,
    Active: product.active,
    "Include in Custom Designs": product.bespokeConcept,
  };
}

export function variantAuditFields(variant: ProductVariant): Fields {
  return {
    Metal: variant.metal,
    "Diamond shape": variant.shape,
    "Total carat weight": formatCarat(variant.caratPoints / 100),
    "Stone count": variant.stoneCount,
    Measurements: variant.measurements,
    "Grading details": variant.grade,
    "Grading report": variant.gradingReportUrl,
    "Estimated lead time": variant.leadTime,
    "Made to order": variant.madeToOrder,
    "INR price": `INR ${(variant.priceInrMinor / 100).toFixed(2)}`,
    "USD price": `USD ${(variant.priceUsdMinor / 100).toFixed(2)}`,
    "GBP price": `GBP ${(variant.priceGbpMinor / 100).toFixed(2)}`,
    "Display order": variant.displayOrder,
    Active: variant.active,
  };
}

function isValue(value: unknown): value is Value {
  return value === null || typeof value === "number" || typeof value === "string" || typeof value === "boolean";
}

export function auditChanges(value: Prisma.JsonValue): Change[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const { field, before, after } = item;
    if (typeof field !== "string" || !isValue(before) || !isValue(after)) return [];
    return [{ field, before, after }];
  });
}
