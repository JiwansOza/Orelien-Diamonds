import { saveCategory } from "@/app/admin/content-actions";
import { AdminForm } from "@/components/admin/form";
import type { CatalogueCategory } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";

function CategoryForm({ category }: { category?: CatalogueCategory }) {
  return <AdminForm action={saveCategory.bind(null, category?.id ?? null)} submit={category ? "Save category" : "Add category"} className="admin-card admin-edit-form category-form">
    {category && <input type="hidden" name="revision" value={category.updatedAt.toISOString()} />}
    <div className="admin-fields">
      <label>Category label<input name="label" required maxLength={60} defaultValue={category?.label} /></label>
      <label>Collection address<input name="slug" required readOnly={Boolean(category)} maxLength={110} defaultValue={category?.slug}
        pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="example-collection" /></label>
      <label>Page heading<input name="title" required maxLength={100} defaultValue={category?.title} /></label>
      <label>Display order<input type="number" name="displayOrder" required min="0" step="1" defaultValue={category?.displayOrder ?? 0} /></label>
      <label className="admin-wide">Description<textarea name="description" required maxLength={300} defaultValue={category?.description} /></label>
    </div>
    <div className="admin-checks"><label><input type="checkbox" name="active" defaultChecked={category?.active ?? true} /> Visible on storefront</label></div>
  </AdminForm>;
}

export default async function CategoriesAdmin({ searchParams }: PageProps<"/admin/categories">) {
  await requireAdmin();
  const [{ saved }, categories] = await Promise.all([
    searchParams,
    getDb().catalogueCategory.findMany({ include: { _count: { select: { products: true } } }, orderBy: [{ displayOrder: "asc" }, { label: "asc" }] }),
  ]);
  return <>
    <div className="admin-page-heading"><div><h1>Categories</h1><p>Hiding a category removes it and its products from the storefront. You can make it visible again.</p></div></div>
    {saved === "1" && <p className="admin-saved" role="status">Category saved.</p>}
    <section className="admin-category-list" aria-label="Existing categories">
      {categories.map(category => <details key={category.id}><summary>{category.label} · {category._count.products} products · {category.active ? "Visible" : "Hidden"}</summary><CategoryForm category={category} /></details>)}
    </section>
    <h2>Add a category</h2>
    <CategoryForm />
  </>;
}
