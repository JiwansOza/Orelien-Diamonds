import { AdminForm } from "./form";
import { saveProduct } from "@/app/admin/catalogue-actions";
import type { Product } from "@/generated/prisma/client";

export function ProductForm({ product, images, categories, managedPhotos }: { product?: Product; images: string[]; categories: { id: string; label: string }[]; managedPhotos?: boolean }) {
  return (
    <AdminForm action={saveProduct.bind(null, product?.id ?? null)} submit={product ? "Save product" : "Create product"} className="admin-card admin-edit-form">
      {product && <input type="hidden" name="revision" value={product.updatedAt.toISOString()} />}
      <div className="admin-fields">
        <label>Product name<input name="name" required maxLength={120} defaultValue={product?.name} /></label>
        {!product && <label>Product slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={110} placeholder="example-ring" /></label>}
        <label>Category<select name="category" required defaultValue={product?.category ?? ""}>
          <option value="" disabled>Choose a category</option>
          {categories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select></label>
        <label>Jewellery type<input name="group" required maxLength={70} defaultValue={product?.group} placeholder="Engagement ring" /></label>
        <label>Display order<input name="displayOrder" type="number" min={0} step={1} required defaultValue={product?.displayOrder ?? 0} /></label>
        <label className="admin-wide">Description<textarea name="description" required maxLength={2000} rows={3} defaultValue={product?.description} /></label>
        {!managedPhotos && <>
          <label>Product image<select name="image" required defaultValue={product?.image ?? ""}>
            <option value="" disabled>Choose a library image</option>
            {images.map((image) => <option key={image} value={image}>{image.replace("/images/", "")}</option>)}
          </select></label>
          <label>Image description<input name="alt" required maxLength={220} defaultValue={product?.alt} /></label>
        </>}
      </div>
      <fieldset>
        <legend>Search appearance</legend>
        <div className="admin-fields">
          <label>Search title<input name="seoTitle" maxLength={70} defaultValue={product?.seoTitle ?? ""} /></label>
          <label>Search description<textarea name="seoDescription" maxLength={170} defaultValue={product?.seoDescription ?? ""} /></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Sizing</legend>
        <div className="admin-fields">
          <label>Size label<input name="sizeLabel" maxLength={60} defaultValue={product?.sizeLabel ?? ""} placeholder="Ring size" /></label>
          <label>Size options<input name="sizeOptions" maxLength={1000} defaultValue={product?.sizeOptions.join(", ")} placeholder="50, 52, 54" /></label>
          <label className="admin-wide">Sizing note<input name="sizeNote" maxLength={300} defaultValue={product?.sizeNote ?? ""} /></label>
        </div>
        <p className="admin-hint">Separate sizes with commas. Leave both size fields empty for a piece without sizing.</p>
        {product && <p className="admin-hint">New sizes start at zero stock. Removing a size hides it and keeps its saved stock.</p>}
      </fieldset>
      <div className="admin-checks">
        <label><input name="active" type="checkbox" defaultChecked={product?.active ?? false} /> Active in preview</label>
        <label><input name="bespokeConcept" type="checkbox" defaultChecked={product?.bespokeConcept ?? false} /> Include in Custom Designs</label>
      </div>
    </AdminForm>
  );
}
