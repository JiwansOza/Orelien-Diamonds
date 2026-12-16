import { requireAdmin } from "@/lib/admin-auth";
import { catalogueImages } from "@/lib/admin-catalogue";
import { getDb } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProduct() {
  await requireAdmin();
  const [images, categories] = await Promise.all([
    catalogueImages(),
    getDb().catalogueCategory.findMany({ where: { active: true }, orderBy: { displayOrder: "asc" }, select: { id: true, label: true } }),
  ]);
  return (
    <>
      <div className="admin-page-heading"><h1>Add product</h1></div>
      <ProductForm images={images} categories={categories} />
    </>
  );
}
