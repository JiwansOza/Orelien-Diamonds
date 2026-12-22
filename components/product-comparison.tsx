"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { formatCarat, formatPrice, productPath, type Product, type Variant, isUploadedPhoto } from "@/lib/catalog";
import { comparisonSize, resolveSelection, selectProduct } from "@/lib/storefront";
import { usePreview } from "./preview-provider";

export function ComparisonChoice({ product, variant }: { product: Product; variant: Variant }) {
  const { preferences: { comparison }, toggleComparison } = usePreview();
  const [pending, setPending] = useState<boolean | null>(null);
  const checked = pending ?? comparison.some(({ productId }) => productId === product.id);

  async function changeSelection(value: boolean) {
    if (pending !== null) return;
    setPending(value);
    try {
      await toggleComparison(selectProduct(product, variant));
    } finally {
      setPending(null);
    }
  }

  return (
    <label className="comparison-choice">
      <input type="checkbox" checked={checked} disabled={!checked && comparison.length === comparisonSize}
        aria-label={`Select ${product.name} for comparison`} onChange={(event) => changeSelection(event.currentTarget.checked)} />
      <span>{checked ? "Selected for comparison" : "Select for comparison"}</span>
    </label>
  );
}

export function ComparisonDrawer() {
  const { preferences: { comparison, country, currency }, products, toggleComparison, showCommercialDetails } = usePreview();
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const resolved = comparison.flatMap((selection) => {
    const item = resolveSelection(selection, products);
    return item ? [{ ...item, selection }] : [];
  });

  if (resolved.length !== comparisonSize) return null;

  const rows = [
    { label: "Jewellery type", cells: resolved.map(({ product }) => product.group) },
    { label: "Metal", cells: resolved.map(({ variant }) => variant.metal) },
    { label: "Diamond shape", cells: resolved.map(({ variant }) => variant.shape) },
    { label: "Total carat weight", numeric: true, cells: resolved.map(({ variant }) => formatCarat(variant.carat)) },
    ...(showCommercialDetails ? [{ label: "Price", numeric: true, cells: resolved.map(({ variant }) => formatPrice(variant.price, currency, country)) }] : []),
  ];

  return (
    <>
      <button className="outline-button filled-button compare-launch" type="button" onClick={() => dialog.current?.showModal()}>Compare (2)</button>
      <dialog ref={dialog} className="store-dialog comparison-dialog" aria-labelledby={headingId}>
        <div className="dialog-top">
          <h2 id={headingId}>Compare jewellery</h2>
          <button type="button" className="icon-control" aria-label="Close comparison" onClick={() => dialog.current?.close()}>
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <table className="comparison-table">
          <caption className="sr-only">Comparison of selected jewellery configurations</caption>
          <thead>
            <tr>
              <th scope="col" className="comparison-spec-label"><span className="sr-only">Specification</span></th>
              {resolved.map(({ product, selection }) => (
                <th scope="col" key={product.id}>
                  <Link href={productPath(product)} onClick={() => dialog.current?.close()}>
                    <Image src={product.image} unoptimized={isUploadedPhoto(product.image)} alt="" width={192} height={192} sizes="(max-width: 530px) 32vw, 192px" />
                    {product.name}
                  </Link>
                  <button className="comparison-remove" type="button" aria-label={`Remove ${product.name} from comparison`} onClick={async () => {
                    dialog.current?.close();
                    await toggleComparison(selection);
                    document.getElementById("main-content")?.focus({ preventScroll: true });
                  }}>Remove</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, cells, numeric }) => (
              <tr key={label}><th scope="row">{label}</th>{cells.map((value, index) => <td key={resolved[index].product.id} className={numeric ? "numeric" : undefined}>{value}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </dialog>
    </>
  );
}
