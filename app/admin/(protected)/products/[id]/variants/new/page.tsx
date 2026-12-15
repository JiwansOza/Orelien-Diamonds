import Link from "next/link";
import { notFound } from "next/navigation";
import { VariantForm } from "@/components/admin/variant-form";
import { requireAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";

type Props = PageProps<"/admin/products/[id]/variants/new">;

export default async function NewVariant({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const product = await getDb().product.findUnique({ where: { id } });
  if (!product) notFound();
  return (
    <div className="admin-narrow">
      <Link className="text-link" href={`/admin/products/${id}`}>Back to {product.name}</Link>
      <div className="admin-page-heading"><h1>Add variant</h1></div>
      <VariantForm product={product} />
    </div>
  );
}
