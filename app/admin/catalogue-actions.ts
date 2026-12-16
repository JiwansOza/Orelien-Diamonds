"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { productAuditFields, recordAdminActivity, variantAuditFields } from "@/lib/admin-activity";
import { requireAdmin } from "@/lib/admin-auth";
import { catalogueError, CatalogueInputError, checkRevision, lockProduct, parseProduct, parseProductImage, parseSlug, parseStock, parseVariant, refreshCatalogue, sizesFor } from "@/lib/admin-catalogue";
import { formatCarat } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { AdminFormState } from "@/components/admin/form";

async function checkCategory(tx: Prisma.TransactionClient, id: string) {
  if (!await tx.catalogueCategory.findFirst({ where: { id, active: true }, select: { id: true } })) {
    throw new CatalogueInputError("Choose a visible catalogue category.");
  }
}

export async function saveProduct(id: string | null, _state: AdminFormState, form: FormData): Promise<AdminFormState> {
  const { adminId: administratorId } = await requireAdmin();
  const db = getDb();
  let saved;
  try {
    const data = parseProduct(form);
    if (!id) {
      const slug = parseSlug(form);
      const image = await parseProductImage(form);
      saved = await db.$transaction(async (tx) => {
        await checkCategory(tx, data.category);
        const product = await tx.product.create({ data: { id: randomUUID(), slug, ...data, ...image } });
        await recordAdminActivity(tx, { administratorId, kind: "PRODUCT_CREATED", entityId: product.id, label: product.name },
          {}, productAuditFields(product));
        return product;
      });
    } else {
      saved = await db.$transaction(async (tx) => {
        const current = await lockProduct(tx, id);
        checkRevision(form, "revision", current.updatedAt);
        if (current.archivedAt) throw new CatalogueInputError("Restore this product before editing.");
        if (current.category !== data.category || data.active) await checkCategory(tx, data.category);
        const managed = await tx.productPhoto.count({ where: { productId: id } });
        const image = managed ? {} : await parseProductImage(form);
        const product = await tx.product.update({ where: { id }, data: { ...data, ...image } });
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
      if (product.archivedAt) throw new CatalogueInputError("Restore this product before editing.");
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
        label: `${product.name} · ${variant.metal} · ${variant.shape} · ${formatCarat(variant.caratPoints / 100)}`,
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


export async function setProductArchived(id: string, archive: boolean, _state: AdminFormState, form: FormData): Promise<AdminFormState> {
  const { adminId: administratorId } = await requireAdmin();
  let slug: string;
  try {
    slug = await getDb().$transaction(async (tx) => {
      const current = await lockProduct(tx, id);
      checkRevision(form, "revision", current.updatedAt);
      if (Boolean(current.archivedAt) === archive) return current.slug;
      await tx.product.update({ where: { id }, data: { archivedAt: archive ? new Date() : null, active: false } });
      await recordAdminActivity(tx, { administratorId, kind: "PRODUCT_AVAILABILITY_UPDATED", entityId: id, label: current.name },
        { Archived: !archive, Active: current.active }, { Archived: archive, Active: false });
      return current.slug;
    });
  } catch (error) {
    return catalogueError(error, "This product has changed.");
  }
  refreshCatalogue(slug);
  revalidatePath(`/admin/products/${id}`);
  redirect(`/admin/products/${id}?saved=${archive ? "archived" : "restored"}`);
}
