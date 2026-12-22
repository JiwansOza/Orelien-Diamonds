"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { formatAmount, formatCarat, formatPrice, productPath, isUploadedPhoto } from "@/lib/catalog";
import { bagCount, bagLineKey, resolveSelection } from "@/lib/storefront";
import { usePreview } from "./preview-provider";

export function ShoppingBagPage() {
  const { preferences: { bag, country, currency }, products, showCommercialDetails, changeBagQuantity, removeBagLine } = usePreview();
  const [message, setMessage] = useState("");
  const rows = bag.map((line) => ({ line, resolved: resolveSelection(line, products) }));
  const quantity = bagCount(bag);
  const subtotal = rows.reduce((sum, { line, resolved }) => sum + (resolved?.variant.price[currency] ?? 0) * line.quantity, 0);
  const subtotalText = formatAmount(subtotal, currency, country);

  async function changeQuantity(key: string, amount: number) {
    const result = await changeBagQuantity(key, amount);
    setMessage(result === "out-of-stock" ? "The requested quantity is unavailable." :
      result === "unavailable" ? "Stock could not be checked. Try again." : "");
  }

  return (
    <>
      <p className="bag-count" role="status">{quantity} {quantity === 1 ? "item" : "items"}</p>
      <p className="bag-notice" role="status">{message}</p>
      {rows.length ? (
        <div className="bag-layout">
          <div>
            <ul className="bag-items" aria-label="Items in your shopping bag">
              {rows.map(({ line, resolved }) => {
                const key = bagLineKey(line);
                if (!resolved) {
                  return (
                    <li className="bag-item" key={key}>
                      <div className="bag-item-details">
                        <h2>Item unavailable</h2>
                        <p>This configuration is no longer in the catalogue.</p>
                        <button type="button" className="text-link" onClick={() => removeBagLine(key)}>Remove item</button>
                      </div>
                    </li>
                  );
                }
                const { product, variant } = resolved;
                const inStock = !showCommercialDetails || variant.availableSizes.includes(line.size);
                const detail = [variant.metal, variant.shape, formatCarat(variant.carat), product.sizes && `${product.sizes.label} ${line.size}`].filter(Boolean);
                const label = `${product.name}, ${detail.join(", ")}`;
                return (
                  <li className="bag-item" key={key}>
                    <Link href={productPath(product)} className="bag-item-image" aria-label={product.name}>
                      <Image src={product.image} unoptimized={isUploadedPhoto(product.image)} alt={product.alt} fill sizes="(max-width: 530px) 100px, 160px" />
                    </Link>
                    <div className="bag-item-details">
                      <h2><Link href={productPath(product)}>{product.name}</Link></h2>
                      <p>{detail.join(" · ")}</p>
                      {!inStock && <p>Out of stock</p>}
                      {showCommercialDetails && <p className="bag-unit-price">{formatPrice(variant.price, currency, country)} each</p>}
                      <div className="bag-item-controls">
                        <div className="bag-quantity" role="group" aria-label={`Quantity for ${label}`}>
                          <button type="button" className="icon-control" aria-label={`Decrease quantity for ${label}`} disabled={line.quantity === 1}
                            onClick={() => changeQuantity(key, -1)}><Minus size={17} aria-hidden="true" /></button>
                          <span aria-live="polite">{line.quantity}</span>
                          <button type="button" className="icon-control" aria-label={`Increase quantity for ${label}`} disabled={!inStock}
                            onClick={() => changeQuantity(key, 1)}><Plus size={17} aria-hidden="true" /></button>
                        </div>
                        <button type="button" className="text-link" aria-label={`Remove ${label} from bag`} onClick={() => { setMessage(""); void removeBagLine(key); }}>Remove</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Link href="/collections" className="text-link">Continue shopping</Link>
          </div>
          <aside className="bag-summary" aria-labelledby="bag-summary-title">
            <h2 id="bag-summary-title">Bag summary</h2>
            {showCommercialDetails && <dl>
              <div><dt>Subtotal</dt><dd aria-live="polite">{subtotalText}</dd></div>
            </dl>}
            <p>Items are saved in this browser. <Link className="text-link" href="/contact">Enquire about your selection</Link></p>
          </aside>
        </div>
      ) : (
        <div className="bag-empty">
          <p>Your bag is empty.</p>
          <Link href="/collections" className="outline-button">Browse collections</Link>
        </div>
      )}
    </>
  );
}
