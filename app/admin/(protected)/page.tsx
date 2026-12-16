import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";

export default async function AdminDashboard() {
  await requireAdmin();
  const products = await getDb().product.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, categoryRecord: { select: { label: true, active: true } }, archivedAt: true, active: true, _count: { select: { variants: true } } },
  });
  return (
    <>
      <div className="admin-page-heading">
        <div><h1>Catalogue</h1><p>{products.length} products · {products.reduce((total, product) => total + product._count.variants, 0)} variants</p></div>
        <Link href="/admin/products/new" className="outline-button filled-button">Add product</Link>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <caption className="sr-only">Catalogue products</caption>
          <thead><tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Variants</th><th scope="col">Status</th></tr></thead>
          <tbody>{products.map((product) => (
            <tr key={product.id}>
              <th scope="row"><Link href={`/admin/products/${product.id}`}>{product.name}</Link></th>
              <td>{product.categoryRecord.label}</td>
              <td>{product._count.variants}</td>
              <td>{product.archivedAt ? "Archived" : !product.categoryRecord.active ? "Category hidden" : product.active ? "Active" : "Draft"}</td>
            </tr>
          ))}</tbody>
        </table>
        {!products.length && <p className="admin-empty">Add a product to start the catalogue.</p>}
      </div>
    </>
  );
}
