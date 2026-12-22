"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { formatPrice, productPath, type Product, type Variant, isUploadedPhoto } from "@/lib/catalog";
import { ComparisonChoice } from "./product-comparison";
import { usePreview } from "./preview-provider";

export function WishlistButton({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { preferences, toggleSaved } = usePreview();
  const saved = preferences.wishlist.includes(product.id);
  return (
    <button className={compact ? "save-product icon-control" : "outline-button detail-save"} type="button"
      aria-label={`Save ${product.name} to wishlist`} aria-pressed={saved} onClick={() => toggleSaved(product.id)}>
      <Heart size={20} strokeWidth={1.4} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
      {!compact && (saved ? "Saved to wishlist" : "Save to wishlist")}
    </button>
  );
}

export function ProductCard({
  product,
  startingVariant = product.variants[0],
  allowComparison = false,
  sizes = "(max-width: 720px) 47vw, (max-width: 880px) 32vw, 24vw",
}: { product: Product; startingVariant?: Variant; allowComparison?: boolean; sizes?: string }) {
  const { preferences, showCommercialDetails } = usePreview();
  return (
    <article className="product-card" data-reveal id={product.id}>
      <div className="product-photo">
        <Image src={product.image} unoptimized={isUploadedPhoto(product.image)} alt={product.alt} fill loading="lazy" sizes={sizes} />
        <WishlistButton product={product} compact />
      </div>
      <div className="product-caption">
        <p className="product-type">{product.group}</p>
        <h3><Link className="product-card-link" href={productPath(product)}>{product.name}</Link></h3>
        {showCommercialDetails && <p className="numeric">{formatPrice(startingVariant.price, preferences.currency, preferences.country)}</p>}
        {allowComparison && <ComparisonChoice product={product} variant={startingVariant} />}
      </div>
    </article>
  );
}
