"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { AdminFormState } from "@/components/admin/form";
import { recordAdminActivity } from "@/lib/admin-activity";
import { requireAdmin } from "@/lib/admin-auth";
import { catalogueError, CatalogueInputError, checkRevision, parseCategory, readCatalogueText } from "@/lib/admin-catalogue";
import { getDb } from "@/lib/db";

export async function saveCategory(id: string | null, _state: AdminFormState, form: FormData): Promise<AdminFormState> {
  const { adminId: administratorId } = await requireAdmin();
  try {
    const data = parseCategory(form);
    await getDb().$transaction(async (tx) => {
      const current = id ? await tx.catalogueCategory.findUnique({ where: { id } }) : null;
      if (id) {
        if (!current) throw new CatalogueInputError("This category could not be found.");
        checkRevision(form, "revision", current.updatedAt);
        if (data.slug !== current.slug) throw new CatalogueInputError("Keep the original category address.");
        const { count } = await tx.catalogueCategory.updateMany({
          where: { id, updatedAt: current.updatedAt },
          data: { ...data, updatedAt: new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1)) },
        });
        if (!count) throw new CatalogueInputError("This category changed. Reload and try again.");
      }
      const entityId = id ?? (await tx.catalogueCategory.create({ data: { id: randomUUID(), ...data } })).id;
      await recordAdminActivity(tx, { administratorId, kind: "CATEGORY_UPDATED", entityId, label: data.label },
        current ? { slug: current.slug, label: current.label, title: current.title, description: current.description, displayOrder: current.displayOrder, active: current.active } : {}, data);
    });
  } catch (error) {
    return catalogueError(error, "This category address is already in use.");
  }
  revalidatePath("/", "layout");
  redirect("/admin/categories?saved=1");
}

export async function saveStorefrontContent(_state: AdminFormState, form: FormData): Promise<AdminFormState> {
  const { adminId: administratorId } = await requireAdmin();
  try {
    const data = {
      homepageIntro: readCatalogueText(form, "homepageIntro", "Homepage introduction", 240, false) || null,
      homepageTitle: readCatalogueText(form, "homepageTitle", "Homepage search title", 70, false) || null,
      homepageDescription: readCatalogueText(form, "homepageDescription", "Homepage search description", 170, false) || null,
      collectionNote: readCatalogueText(form, "collectionNote", "Collection notice", 180, false) || null,
    };
    await getDb().$transaction(async (tx) => {
      const id = "storefront";
      const current = await tx.storefrontContent.findUnique({ where: { id } });
      if (current) {
        checkRevision(form, "revision", current.updatedAt);
        const { count } = await tx.storefrontContent.updateMany({
          where: { id, updatedAt: current.updatedAt },
          data: { ...data, updatedAt: new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1)) },
        });
        if (!count) throw new CatalogueInputError("The storefront content changed. Reload and try again.");
      } else {
        if (form.get("revision") !== "") throw new CatalogueInputError("Reload the storefront content.");
        await tx.storefrontContent.create({ data: { id, ...data } });
      }
      await recordAdminActivity(tx, { administratorId, kind: "STOREFRONT_CONTENT_UPDATED", entityId: id, label: "Storefront content" },
        current ? { homepageIntro: current.homepageIntro, homepageTitle: current.homepageTitle, homepageDescription: current.homepageDescription, collectionNote: current.collectionNote } : {}, data);
    });
  } catch (error) {
    return catalogueError(error, "The storefront content changed. Reload and try again.");
  }
  revalidatePath("/", "layout");
  redirect("/admin/content?saved=1");
}
