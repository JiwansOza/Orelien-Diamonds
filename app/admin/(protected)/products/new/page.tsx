import { requireAdmin } from "@/lib/admin-auth";
import { catalogueImages } from "@/lib/admin-catalogue";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProduct() {
  await requireAdmin();
  const images = await catalogueImages();
  return (
    <>
      <div className="admin-page-heading"><h1>Add product</h1></div>
      <ProductForm images={images} />
    </>
  );
}
