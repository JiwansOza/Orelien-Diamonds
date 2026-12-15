import type { Product, Variant } from "./catalog";

export const comparisonSize = 2;

export type ProductSelection = { productId: string; variantKey: string };
export type BagLine = ProductSelection & { size: string; quantity: number };

function variantKey(variant: Variant) {
  return JSON.stringify([variant.metal, variant.shape, variant.carat]);
}

export function selectProduct(product: Product, variant: Variant): ProductSelection {
  return { productId: product.id, variantKey: variantKey(variant) };
}

export function readSelection(value: unknown): ProductSelection | null {
  if (!value || typeof value !== "object") return null;
  const { productId, variantKey: key } = value as Partial<ProductSelection>;
  return typeof productId === "string" && typeof key === "string" ? { productId, variantKey: key } : null;
}

export function resolveSelection(value: ProductSelection, products: Product[]) {
  const product = products.find(({ id }) => id === value.productId);
  const variant = product?.variants.find((item) => variantKey(item) === value.variantKey);
  return product && variant ? { product, variant } : null;
}

export function variantSignature(selection: ProductSelection) {
  try {
    const key: unknown = JSON.parse(selection.variantKey);
    if (!Array.isArray(key) || key.length !== 3) return null;
    const [metal, shape, carat] = key;
    if (typeof metal !== "string" || typeof shape !== "string" || typeof carat !== "number") return null;
    const caratPoints = Math.round(carat * 100);
    if (caratPoints <= 0 || caratPoints > 2147483647 || caratPoints / 100 !== carat) return null;
    return { productId: selection.productId, metal, shape, caratPoints };
  } catch {
    return null;
  }
}

export function bagLineKey({ productId, variantKey: variant, size }: Omit<BagLine, "quantity">) {
  return JSON.stringify([productId, variant, size]);
}

export function validSize(product: Product, size: unknown): size is string {
  return typeof size === "string" && (product.sizes ? product.sizes.values.includes(size) : size === "");
}

export function readBag(value: unknown): BagLine[] {
  if (!Array.isArray(value)) return [];

  const lines = new Map<string, BagLine>();
  for (const item of value) {
    const selection = readSelection(item);
    if (!selection) continue;
    const { size, quantity } = item as Partial<BagLine>;
    if (typeof size !== "string" || typeof quantity !== "number" || !Number.isSafeInteger(quantity) || quantity < 1) continue;
    const line = { ...selection, size, quantity };
    lines.set(bagLineKey(line), line);
  }
  return [...lines.values()];
}

export function readComparison(value: unknown): ProductSelection[] {
  if (!Array.isArray(value)) return [];

  const selections = new Map<string, ProductSelection>();
  for (const item of value) {
    const selection = readSelection(item);
    if (!selection || selections.has(selection.productId)) continue;
    selections.set(selection.productId, selection);
    if (selections.size === comparisonSize) break;
  }
  return [...selections.values()];
}

export function bagCount(bag: BagLine[]) {
  return bag.reduce((count, { quantity }) => count + quantity, 0);
}
