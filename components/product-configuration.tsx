"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { formatCarat, formatPrice, type Product, type Variant } from "@/lib/catalog";
import { selectProduct } from "@/lib/storefront";
import { ComparisonChoice } from "./product-comparison";
import { WishlistButton } from "./product-card";
import { usePreview } from "./preview-provider";

function ConfigurationField({ label, children }: { label: string; children: ReactNode }) {
  return <label className="catalogue-field"><span>{label}</span>{children}</label>;
}

export function ProductConfiguration({ product }: { product: Product }) {
  const { preferences: { currency, country }, showCommercialDetails, addToBag } = usePreview();
  const [selected, setSelected] = useState(product.variants[0]);
  const [size, setSize] = useState("");
  const [bagNotice, setBagNotice] = useState<"added" | "out-of-stock" | "unavailable" | null>(null);
  const [checkingStock, setCheckingStock] = useState(false);
  const hasStock = (value: string) => !showCommercialDetails || selected.availableSizes.includes(value);
  const available = !showCommercialDetails || (product.sizes && !size
    ? selected.availableSizes.length > 0
    : hasStock(size));
  const specs = [
    { label: "Stone count", value: selected.stoneCount },
    { label: "Measurements", value: selected.measurements },
    { label: "Grading details", value: selected.grade },
    { label: "Estimated lead time", value: selected.leadTime },
  ].filter(({ value }) => value);
  const metals = [...new Set(product.variants.map((variant) => variant.metal))];
  const metalVariants = product.variants.filter((variant) => variant.metal === selected.metal);
  const shapes = [...new Set(metalVariants.map((variant) => variant.shape))];
  const weightVariants = metalVariants.filter((variant) => variant.shape === selected.shape);

  function chooseVariant(next: Variant | undefined) {
    if (!next) return;
    setSelected(next);
    if (showCommercialDetails && size && !next.availableSizes.includes(size)) setSize("");
  }

  function chooseMetal(metal: string) {
    const options = product.variants.filter((variant) => variant.metal === metal);
    const matchingShape = options.filter((variant) => variant.shape === selected.shape);
    const next = matchingShape.find((variant) => variant.carat === selected.carat) ?? matchingShape[0] ?? options[0];
    chooseVariant(next);
  }

  function chooseShape(shape: string) {
    const options = metalVariants.filter((variant) => variant.shape === shape);
    const next = options.find((variant) => variant.carat === selected.carat) ?? options[0];
    chooseVariant(next);
  }

  function chooseWeight(weight: string) {
    const next = weightVariants.find((variant) => variant.carat === Number(weight));
    chooseVariant(next);
  }

  async function submitToBag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCheckingStock(true);
    try {
      setBagNotice(await addToBag(selectProduct(product, selected), size));
    } finally {
      setCheckingStock(false);
    }
  }

  return (
    <>
      {showCommercialDetails && <p className="detail-price" aria-live="polite">
        <span className="price-label">Price</span> {formatPrice(selected.price, currency, country)}
      </p>}
      <form onSubmit={submitToBag} onChange={() => setBagNotice(null)}>
        <fieldset className="configuration-fields">
          <legend>Choose your configuration</legend>
          <ConfigurationField label="Metal">
            <select value={selected.metal} onChange={(event) => chooseMetal(event.target.value)}>
              {metals.map((metal) => <option key={metal}>{metal}</option>)}
            </select>
          </ConfigurationField>
          <ConfigurationField label="Diamond shape">
            <select value={selected.shape} onChange={(event) => chooseShape(event.target.value)}>
              {shapes.map((shape) => <option key={shape}>{shape}</option>)}
            </select>
          </ConfigurationField>
          <ConfigurationField label="Total carat weight">
            <select value={selected.carat} onChange={(event) => chooseWeight(event.target.value)}>
              {weightVariants.map(({ carat }) => <option key={carat} value={carat}>{formatCarat(carat)}</option>)}
            </select>
          </ConfigurationField>
          {product.sizes && (
            <>
              <ConfigurationField label={product.sizes.label}>
                <select required value={size} onChange={(event) => setSize(event.target.value)} aria-describedby="configuration-size-note">
                  <option value="">Choose size</option>
                  {product.sizes.values.map((value) => (
                    <option key={value} value={value} disabled={!hasStock(value)}>
                      {value}{hasStock(value) ? "" : " (out of stock)"}
                    </option>
                  ))}
                </select>
              </ConfigurationField>
              <p className="configuration-note" id="configuration-size-note">{product.sizes.note}</p>
              {/ring size/i.test(product.sizes.label) && <Link href="/ring-size-guide" className="text-link">Ring size guide</Link>}
            </>
          )}
        </fieldset>
        {showCommercialDetails && <p className="configuration-note" aria-live="polite">{available ? "In stock" : selected.madeToOrder ? "Made to order by enquiry" : "Out of stock"}</p>}
        <div className="detail-actions">
          <button className="outline-button filled-button" type="submit" disabled={!available || checkingStock}>
            {checkingStock ? "Checking stock…" : "Add to Bag"}
          </button>
          <WishlistButton product={product} />
          {!showCommercialDetails ? <Link href="/bespoke#enquiry" className="text-link">Enquire about this piece</Link>
            : selected.madeToOrder ? <Link href="/bespoke#contact" className="text-link">Enquire about made-to-order options</Link>
              : product.bespokeConcept && <Link href="/bespoke" className="text-link">Explore Bespoke</Link>}
        </div>
      </form>
      <div className="bag-notice" role="status">
        {bagNotice === "added" && <>Added to your bag. <Link href="/bag">View shopping bag</Link></>}
        {bagNotice === "out-of-stock" && "The requested quantity is unavailable."}
        {bagNotice === "unavailable" && "Stock could not be checked. Try again."}
      </div>
      <ComparisonChoice product={product} variant={selected} />
      {showCommercialDetails && <div className="configuration-specs" aria-live="polite">
        {specs.length > 0 && <dl>{specs.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd className="numeric">{value}</dd></div>)}</dl>}
        {selected.gradingReportUrl && <a className="text-link" href={selected.gradingReportUrl} rel="noreferrer">View grading report</a>}
      </div>}
    </>
  );
}
