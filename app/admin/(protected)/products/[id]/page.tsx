import Link from "next/link";
import { notFound } from "next/navigation";
import { setProductArchived } from "@/app/admin/catalogue-actions";
import { AdminForm } from "@/components/admin/form";
import { ProductPhotos } from "@/components/admin/product-photos";
import { productPhotoList } from "@/lib/product-photos";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/admin-auth";
import { catalogueImages, sizesFor } from "@/lib/admin-catalogue";
import { getDb } from "@/lib/db";
import { formatCarat, productPath } from "@/lib/catalog";

type Props = PageProps<"/admin/products/[id]">;

export default async function EditProduct({ params, searchParams }: Props) {
  await requireAdmin();
  const { id } = await params;
  const [{ saved }, product, images, categories] = await Promise.all([
    searchParams,
    getDb().product.findUnique({
      where: { id },
      include: { categoryRecord: { select: { active: true, label: true } }, photos: productPhotoList, variants: { orderBy: [{ displayOrder: "asc" }, { id: "asc" }], include: { inventory: true } } },
    }),
    catalogueImages(),
    getDb().catalogueCategory.findMany({ where: { active: true }, orderBy: { displayOrder: "asc" }, select: { id: true, label: true } }),
  ]);
  if (!product) notFound();
  const sizes = sizesFor(product);
  const formCategories = product.categoryRecord.active ? categories : [{ id: product.category, label: product.categoryRecord.label + " (hidden)" }, ...categories];

  return (
    <>
      <div className="admin-page-heading">
        <div><h1>{product.name}</h1><p>{product.archivedAt ? "Archived" : product.active && product.categoryRecord.active ? "Active in preview" : "Draft"}</p></div>
        {!product.archivedAt && <div className="admin-photo-controls">
          <a className="text-link" href="#product-photos">Manage photos</a>
          {product.active && product.categoryRecord.active && product.variants.some((variant) => variant.active) &&
            <Link className="text-link" href={productPath({ slug: product.slug })}>View product in preview</Link>}
        </div>}
      </div>
      {saved === "product" && <p className="admin-saved" role="status">Product saved.</p>}
      {saved === "variant" && <p className="admin-saved" role="status">Variant and stock saved.</p>}
      {saved === "archived" && <p className="admin-saved" role="status">Product archived.</p>}
      {saved === "restored" && <p className="admin-saved" role="status">Product restored as a draft.</p>}
      {!product.archivedAt && <>
      <div className="admin-product-layout">
        <section aria-labelledby="product-details-title">
          <h2 id="product-details-title">Product details</h2>
          <ProductForm product={product} images={images} categories={formCategories} managedPhotos={product.photos.length > 0} />
        </section>
        <section aria-labelledby="variants-title">
          <div className="admin-section-heading">
            <h2 id="variants-title">Variants and stock</h2>
            <Link href={`/admin/products/${id}/variants/new`} className="outline-button filled-button">Add variant</Link>
          </div>
          {product.variants.length ? (
            <ul className="admin-variants">
              {product.variants.map((variant) => {
                const stock = variant.inventory.filter(({ size }) => sizes.includes(size)).reduce((sum, item) => sum + item.quantity, 0);
                return (
                  <li key={variant.id}>
                    <Link href={`/admin/products/${id}/variants/${variant.id}`}>
                      {variant.metal} · {variant.shape} · {formatCarat(variant.caratPoints / 100)}
                    </Link>
                    <span>{variant.active ? "Active" : "Draft"} · {stock} units</span>
                  </li>
                );
              })}
            </ul>
          ) : <p className="admin-empty">Add a variant to configure its prices and stock.</p>}
        </section>
      </div>
      <ProductPhotos product={product} photos={product.photos} saved={saved === "photos"} />
      </>}
      <details className="archive-controls">
        <summary>{product.archivedAt ? "Restore product" : "Archive product"}</summary>
        <p className="admin-hint">{product.archivedAt ? "Restores the product as a draft." : "Removes the product from the storefront while retaining its catalogue records."}</p>
        <AdminForm action={setProductArchived.bind(null, id, !product.archivedAt)}
          submit={product.archivedAt ? "Restore as draft" : "Archive this product"}>
          <input type="hidden" name="revision" value={product.updatedAt.toISOString()} />
        </AdminForm>
      </details>
    </>
  );
}
