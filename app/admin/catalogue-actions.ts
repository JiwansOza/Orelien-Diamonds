"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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
}

export async function saveProduct(id: string | null, _state: AdminFormState, form: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const db = getDb();
  let saved;
  try {
    const data = await parseProduct(form);
    if (!id) {
      saved = await db.product.create({ data: { id: randomUUID(), slug: parseSlug(form), ...data } });
    } else {
      saved = await db.$transaction(async (tx) => {
        const current = await lockProduct(tx, id);
        checkRevision(form, "revision", current.updatedAt);
        const product = await tx.product.update({ where: { id }, data });
        const variants = await tx.productVariant.findMany({ where: { productId: id }, select: { id: true } });
        const rows = variants.flatMap(({ id: variantId }) => sizesFor(product).map((size) => ({ variantId, size, quantity: 0 })));
        if (rows.length) await tx.variantInventory.createMany({ data: rows, skipDuplicates: true });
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
  await requireAdmin();
  let slug;
  try {
    const data = parseVariant(form);
    slug = await getDb().$transaction(async (tx) => {
      const product = await lockProduct(tx, productId);
      checkRevision(form, "productRevision", product.updatedAt);
      const stock = parseStock(form, sizesFor(product));
      let id = variantId;
      if (id) {
        const current = await tx.productVariant.findFirst({ where: { id, productId } });
        if (!current) throw new CatalogueInputError("This variant could not be found.");
        checkRevision(form, "revision", current.updatedAt);
        await tx.productVariant.update({ where: { id }, data });
      } else {
        const created = await tx.productVariant.create({ data: { ...data, productId }, select: { id: true } });
        id = created.id;
      }

      for (const { size, quantity } of stock) {
        await tx.variantInventory.upsert({
          where: { variantId_size: { variantId: id, size } },
          create: { variantId: id, size, quantity },
          update: { quantity },
        });
      }
      return product.slug;
    });
  } catch (error) {
    return catalogueError(error, "A variant with this metal, shape and carat weight already exists.");
  }
  refreshCatalogue(slug);
  redirect(`/admin/products/${productId}?saved=variant`);
}
