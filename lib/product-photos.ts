import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { getDb, hasDatabase } from "./db";

export const productPhotoList = {
  select: { id: true, position: true, alt: true, libraryPath: true },
  orderBy: [{ position: "asc" }, { id: "asc" }],
} satisfies Prisma.ProductPhotoFindManyArgs;

export function photoSource(photo: { id: string; libraryPath: string | null }, admin = false) {
  return photo.libraryPath ?? (admin ? `/admin/media/${photo.id}` : `/media/products/${photo.id}`);
}

export async function serveProductPhoto(id: string, admin = false) {
  if (!hasDatabase() || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) {
    return new Response(null, { status: 404 });
  }

  const photo = await getDb().productPhoto.findFirst({
    where: {
      id,
      ...(admin ? {} : { product: { active: true, archivedAt: null, categoryRecord: { active: true }, variants: { some: { active: true } } } }),
    },
    select: { content: true },
  });
  if (!photo?.content) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(photo.content), {
    headers: {
      "Content-Type": "image/webp",
      "Content-Length": String(photo.content.byteLength),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
