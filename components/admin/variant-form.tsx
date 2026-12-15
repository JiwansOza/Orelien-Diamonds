import { AdminForm } from "./form";
import { sizesFor } from "@/lib/admin-catalogue";
import { saveVariant } from "@/app/admin/catalogue-actions";
import type { Product, ProductVariant, VariantInventory } from "@/generated/prisma/client";

export function VariantForm({ product, variant }: { product: Product; variant?: ProductVariant & { inventory: VariantInventory[] } }) {
  const format = (amount: number | undefined) => amount === undefined ? "" : (amount / 100).toFixed(2);
  return (
    <AdminForm action={saveVariant.bind(null, product.id, variant?.id ?? null)} submit={variant ? "Save variant and stock" : "Create variant"} className="admin-card admin-edit-form">
      <input type="hidden" name="productRevision" value={product.updatedAt.toISOString()} />
      {variant && <input type="hidden" name="revision" value={variant.updatedAt.toISOString()} />}
      <div className="admin-fields">
        <label>Metal<input name="metal" maxLength={80} required defaultValue={variant?.metal} placeholder="14K yellow gold" /></label>
        <label>Diamond shape<input name="shape" maxLength={80} required defaultValue={variant?.shape} placeholder="Round brilliant" /></label>
        <label>Total carat weight<input name="carat" type="number" min="0.01" step="0.01" required defaultValue={format(variant?.caratPoints)} /></label>
        <label>Display order<input name="displayOrder" type="number" min="0" step="1" required defaultValue={variant?.displayOrder ?? 0} /></label>
      </div>
      <fieldset>
        <legend>Demo prices</legend>
        <div className="admin-fields admin-prices">
          <label>INR price<input name="priceInr" type="number" min="0" step="0.01" required defaultValue={format(variant?.priceInrMinor)} /></label>
          <label>USD price<input name="priceUsd" type="number" min="0" step="0.01" required defaultValue={format(variant?.priceUsdMinor)} /></label>
          <label>GBP price<input name="priceGbp" type="number" min="0" step="0.01" required defaultValue={format(variant?.priceGbpMinor)} /></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Stock by size</legend>
        <div className="admin-stock">
          {sizesFor(product).map((size, index) => (
            <label key={size}>{size ? `${product.sizeLabel} ${size}` : "Stock quantity"}
              <input name={`stock-${index}`} type="number" min="0" step="1" required
                defaultValue={variant?.inventory.find((row) => row.size === size)?.quantity ?? 0} />
            </label>
          ))}
        </div>
        <p className="admin-hint">Zero marks the size out of stock in the preview.</p>
      </fieldset>
      <div className="admin-checks">
        <label><input type="checkbox" name="active" defaultChecked={variant?.active ?? true} /> Active variant</label>
      </div>
    </AdminForm>
  );
}
