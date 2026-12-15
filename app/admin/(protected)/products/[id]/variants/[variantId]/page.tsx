import { formatCarat } from "@/lib/catalog";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VariantForm } from "@/components/admin/variant-form";
import { requireAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";

type Props = PageProps<"/admin/products/[id]/variants/[variantId]">;

export default async function EditVariant({ params }: Props) {
  await requireAdmin();
  const { id, variantId } = await params;
  const variant = await getDb().productVariant.findFirst({
    where: { id: variantId, productId: id },
    include: { product: true, inventory: true },
  });
  if (!variant) notFound();
  return (
    <div className="admin-narrow">
      <Link className="text-link" href={`/admin/products/${id}`}>Back to {variant.product.name}</Link>
      <div className="admin-page-heading"><div><h1>Edit variant</h1><p>{variant.metal} · {variant.shape} · {formatCarat(variant.caratPoints / 100)}</p></div></div>
      <VariantForm product={variant.product} variant={variant} />
    </div>
  );
}
