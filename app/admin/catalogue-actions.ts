"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { productAuditFields, recordAdminActivity, variantAuditFields } from "@/lib/admin-activity";
import { requireAdmin } from "@/lib/admin-auth";
import { catalogueError, CatalogueInputError, checkRevision, lockProduct, parseProduct, parseSlug, parseStock, parseVariant, sizesFor } from "@/lib/admin-catalogue";
import { getDb } from "@/lib/db";
import type { AdminFormState } from "@/components/admin/form";

function refreshCatalogue(slug: string) {
  revalidatePath("/");
  revalidatePath("/collections");
  revalidatePath("/collections/[category]", "page");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/bag");
  revalidatePath("/admin");
  revalidatePath("/admin/activity");
}

export async function saveProduct(id: string | null, _state: AdminFormState, form: FormData): Promise<AdminFormState> {
  const { adminId: administratorId } = await requireAdmin();
  const db = getDb();
  let saved;
  try {
    const data = await parseProduct(form);
    if (!id) {
      const slug = parseSlug(form);
      saved = await db.$transaction(async (tx) => {
        const product = await tx.product.create({ data: { id: randomUUID(), slug, ...data } });
        await recordAdminActivity(tx, { administratorId, kind: "PRODUCT_CREATED", entityId: product.id, label: product.name },
          {}, productAuditFields(product));
        return product;
      });
    } else {
      saved = await db.$transaction(async (tx) => {
        const current = await lockProduct(tx, id);
        checkRevision(form, "revision", current.updatedAt);
        const product = await tx.product.update({ where: { id }, data });
        const variants = await tx.productVariant.findMany({ where: { productId: id }, select: { id: true } });
        const rows = variants.flatMap(({ id: variantId }) => sizesFor(product).map((size) => ({ variantId, size, quantity: 0 })));
        if (rows.length) await tx.variantInventory.createMany({ data: rows, skipDuplicates: true });
        await recordAdminActivity(tx, { administratorId, kind: "PRODUCT_UPDATED", entityId: id, label: product.name },
          productAuditFields(current), productAuditFields(product));
        return product;
      });
    }
  } catch (error) {
    return catalogueError(error, "That product slug is already in use.");
  }
  refreshCatalogue(saved.slug);
  redirect(`/admin/products/${saved.id}?saved=product`);
}

export async function saveVariant(productId: string, variantId: string | null, _state: AdminFormState, form: FormData): Promise<AdminFormState> {
  const { adminId: administratorId } = await requireAdmin();
  let slug;
  try {
    const data = parseVariant(form);
    slug = await getDb().$transaction(async (tx) => {
      const product = await lockProduct(tx, productId);
      checkRevision(form, "productRevision", product.updatedAt);
      const stock = parseStock(form, sizesFor(product));
      const current = variantId ? await tx.productVariant.findFirst({
        where: { id: variantId, productId },
        include: { inventory: true },
      }) : null;

      if (variantId && !current) throw new CatalogueInputError("This variant could not be found.");
      if (current) checkRevision(form, "revision", current.updatedAt);
      const variant = current
        ? await tx.productVariant.update({ where: { id: current.id }, data })
        : await tx.productVariant.create({ data: { ...data, productId } });
      const target = {
        administratorId,
        entityId: variant.id,
        productId,
        label: `${product.name} · ${variant.metal} · ${variant.shape} · ${variant.caratPoints / 100} ct`,
      };
      await recordAdminActivity(tx, { ...target, kind: current ? "VARIANT_UPDATED" : "VARIANT_CREATED" },
        current ? variantAuditFields(current) : {}, variantAuditFields(variant));

      const before: Record<string, number> = {};
      const after: Record<string, number> = {};
      for (const { size, quantity } of stock) {
        const previous = current?.inventory.find((row) => row.size === size)?.quantity ?? 0;
        const field = size ? `Stock · ${product.sizeLabel} ${size}` : "Stock quantity";
        before[field] = previous;
        after[field] = quantity;
        await tx.variantInventory.upsert({
          where: { variantId_size: { variantId: variant.id, size } },
          create: { variantId: variant.id, size, quantity },
          update: { quantity },
        });
      }
      await recordAdminActivity(tx, { ...target, kind: "STOCK_UPDATED" }, before, after);
      return product.slug;
    });
  } catch (error) {
    return catalogueError(error, "A variant with this metal, shape and carat weight already exists.");
  }
  refreshCatalogue(slug);
  redirect(`/admin/products/${productId}?saved=variant`);
}
