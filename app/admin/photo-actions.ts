"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import type { AdminFormState } from "@/components/admin/form";
import { recordAdminActivity } from "@/lib/admin-activity";
import { requireAdmin } from "@/lib/admin-auth";
import { catalogueError, CatalogueInputError, checkRevision, lockProduct, refreshCatalogue } from "@/lib/admin-catalogue";
import { getDb } from "@/lib/db";
import { productPhotoList } from "@/lib/product-photos";

const maxPhotos = 8;
type PhotoChange = { type: "add" } | { type: "replace"; photoId: string } | { type: "move"; photoId: string; direction: -1 | 1 };

async function readPhoto(form: FormData) {
  const file = form.get("photo");
  if (!(file instanceof File) || !file.size) throw new CatalogueInputError("Choose a photo to upload.");
  if (file.size > 8 * 1024 * 1024) throw new CatalogueInputError("Choose a photo up to 8 MB.");
  const alt = form.get("photoAlt");
  if (typeof alt !== "string" || !alt.trim() || alt.trim().length > 220) {
    throw new CatalogueInputError("Enter a photo description of up to 220 characters.");
  }

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    // Check the raster signature before passing input to the image decoder.
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const webp = bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
    if (!jpeg && !png && !webp) throw new Error("Unexpected image format.");
    const image = sharp(bytes, { limitInputPixels: 40_000_000, failOn: "warning" });
    const { pages } = await image.metadata();
    if (pages && pages > 1) throw new Error("Animated image.");
    const content = await image.autoOrient()
      .resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 86 }).toBuffer();
    return { id: randomUUID(), content: new Uint8Array(content), alt: alt.trim(), libraryPath: null };
  } catch {
    throw new CatalogueInputError("Choose a readable, still JPG, PNG or WebP photo under 40 megapixels.");
  }
}

export async function saveProductPhotos(productId: string, change: PhotoChange, _state: AdminFormState, form: FormData): Promise<AdminFormState> {
  const { adminId: administratorId } = await requireAdmin();
  let slug: string;
  try {
    const upload = change.type === "move" ? null : await readPhoto(form);
    slug = await getDb().$transaction(async (tx) => {
      const product = await lockProduct(tx, productId);
      checkRevision(form, "revision", product.updatedAt);
      if (product.archivedAt) throw new CatalogueInputError("Restore this product before editing.");
      const photos = await tx.productPhoto.findMany({ where: { productId }, ...productPhotoList });
      const library = { id: randomUUID(), position: 0, libraryPath: product.image, alt: product.alt };
      const current = photos.length ? photos : [library];
      const updated = [...current];
      const photoId = change.type === "add" ? null : change.photoId;
      const index = current.findIndex((photo) => photo.id === photoId);
      if (change.type !== "add" && index < 0 && !(photoId === "library" && !photos.length)) {
        throw new CatalogueInputError("This photo could not be found. Reload the page and try again.");
      }

      if (change.type === "move") {
        const destination = index + change.direction;
        if ((change.direction !== -1 && change.direction !== 1) || index < 0 || destination < 0 || destination >= current.length) {
          throw new CatalogueInputError("This photo cannot move further in that direction.");
        }
        [updated[index], updated[destination]] = [updated[destination], updated[index]];
        await tx.productPhoto.update({ where: { id: current[index].id }, data: { position: destination } });
        await tx.productPhoto.update({ where: { id: current[destination].id }, data: { position: index } });
      } else if (upload) {
        if (change.type === "add" && current.length >= maxPhotos) {
          throw new CatalogueInputError("A product can have up to 8 photos. Replace a photo to update it.");
        }
        const position = change.type === "add" ? current.length : Math.max(index, 0);
        updated[position] = { ...upload, position };
        if (change.type === "add" && !photos.length) {
          await tx.productPhoto.create({ data: { ...library, productId } });
        }
        if (change.type === "replace" && index >= 0) {
          await tx.productPhoto.delete({ where: { id: current[index].id } });
        }
        await tx.productPhoto.create({ data: { ...upload, productId, position } });
      }

      const activityFields = (list: typeof current) => Object.fromEntries(list.map(({ id, alt, libraryPath }, position) =>
        [`Photo ${position + 1}${position === 0 ? " (cover)" : ""}`, `${alt} · ${libraryPath ?? id}`]));
      await recordAdminActivity(tx, { administratorId, kind: "PRODUCT_PHOTOS_UPDATED", entityId: productId, label: product.name },
        activityFields(current), activityFields(updated));
      await tx.product.update({
        where: { id: productId },
        data: { updatedAt: new Date(Math.max(Date.now(), product.updatedAt.getTime() + 1)) },
      });
      return product.slug;
    });
  } catch (error) {
    return catalogueError(error, "These photos changed. Reload the page and try again.");
  }

  refreshCatalogue(slug);
  revalidatePath(`/admin/products/${productId}`);
  redirect(`/admin/products/${productId}?saved=photos#product-photos`);
}
