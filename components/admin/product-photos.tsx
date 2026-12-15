import Image from "next/image";
import { saveProductPhotos } from "@/app/admin/photo-actions";
import { photoSource } from "@/lib/product-photos";
import { AdminForm } from "./form";
import { PhotoFileInput } from "./photo-file-input";

type Photo = { id: string; alt: string; libraryPath: string | null };

export function ProductPhotos({ product, photos, saved }: {
  product: { id: string; image: string; alt: string; updatedAt: Date };
  photos: Photo[];
  saved: boolean;
}) {
  const gallery = photos.length ? photos : [{ id: "library", alt: product.alt, libraryPath: product.image }];
  const revision = <input type="hidden" name="revision" value={product.updatedAt.toISOString()} />;

  return (
    <section id="product-photos" className="admin-photos" aria-labelledby="product-photos-title">
      <h2 id="product-photos-title">Product photos</h2>
      <p className="admin-hint">The first photo is the cover on the storefront. Upload JPG, PNG or WebP files up to 8 MB each. A product can have up to 8 photos.</p>
      {saved && <p className="admin-saved" role="status">Product photos saved.</p>}
      <ol className="admin-photo-list">
        {gallery.map((photo, index) => (
          <li key={photo.id} className="admin-card admin-photo-card">
            <div className="admin-photo-preview">
              <Image src={photoSource(photo, true)} alt={photo.alt} width={128} height={128} unoptimized={!photo.libraryPath} />
              <div><h3>{index === 0 ? "Cover photo" : `Photo ${index + 1}`}</h3><p>{photo.alt}</p></div>
            </div>
            {gallery.length > 1 && (
              <div className="admin-photo-controls">
                {index > 0 && <AdminForm submit="Move up" action={saveProductPhotos.bind(null, product.id, { type: "move", photoId: photo.id, direction: -1 })}>{revision}</AdminForm>}
                {index < gallery.length - 1 && <AdminForm submit="Move down" action={saveProductPhotos.bind(null, product.id, { type: "move", photoId: photo.id, direction: 1 })}>{revision}</AdminForm>}
              </div>
            )}
            <details>
              <summary>Replace photo</summary>
              <AdminForm submit="Save replacement" className="admin-edit-form admin-photo-form"
                action={saveProductPhotos.bind(null, product.id, { type: "replace", photoId: photo.id })}>
                {revision}
                <PhotoFileInput />
                <label>Photo description<input name="photoAlt" required maxLength={220} defaultValue={photo.alt} /></label>
              </AdminForm>
            </details>
          </li>
        ))}
      </ol>
      {gallery.length < 8 && (
        <AdminForm submit="Upload photo" className="admin-card admin-edit-form admin-photo-form" action={saveProductPhotos.bind(null, product.id, { type: "add" })}>
          {revision}
          <PhotoFileInput />
          <label>Photo description<input name="photoAlt" required maxLength={220} /></label>
        </AdminForm>
      )}
    </section>
  );
}
