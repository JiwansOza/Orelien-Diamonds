"use client";

import type { KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categoryTiles, collectionPath, productsFor, isUploadedPhoto } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import { usePreview } from "./preview-provider";

export function Collection() {
  const { products, collections: categories, category, chooseCategory } = usePreview();
  const filtered = category === "all" ? productsFor(products, "all").slice(0, 4) : productsFor(products, category);

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const last = categories.length - 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? last :
      event.key === "ArrowRight" ? (index + 1) % categories.length : (index + last) % categories.length;
    chooseCategory(categories[next].id);
    document.getElementById(`category-tab-${categories[next].id}`)?.focus();
  }

  return (
    <section className="section page-wrap collection" id="collections" aria-labelledby="collection-title">
      <div className="section-head" data-reveal>
        <p className="eyebrow">Fine Jewellery</p>
        <h2 id="collection-title">Our Signature Collection</h2>
      </div>
      <div role="tablist" aria-label="Jewellery categories" className="category-tabs">
        {categories.map(({ id, label }, index) => (
          <button key={id} type="button" role="tab" id={`category-tab-${id}`} aria-selected={category === id}
            aria-controls="collection-panel" tabIndex={category === id ? 0 : -1}
            onClick={() => chooseCategory(id)} onKeyDown={(event) => moveTab(event, index)}>
            {label}
          </button>
        ))}
      </div>
      <div id="collection-panel" role="tabpanel" aria-labelledby={`category-tab-${category}`} tabIndex={0} className="product-grid">
        {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
      <p className="collection-note">Concept jewellery and demonstration prices.</p>
    </section>
  );
}

export function BrowseCategories() {
  const { products, collections } = usePreview();
  const visible = collections.filter(({ id }) => id !== "all" && id !== "custom");
  const titles = new Map(categoryTiles.map(({ category, title }) => [category, title]));
  const tiles = [...visible].sort((left, right) => {
    const heroOrder = (category: string) => {
      const position = categoryTiles.findIndex((tile) => tile.category === category);
      return position < 0 ? categoryTiles.length : position;
    };
    return heroOrder(left.id) - heroOrder(right.id);
  });
  return (
    <section className="section page-wrap browse" id="categories" aria-labelledby="browse-title">
      <div className="section-head" data-reveal>
        <h2 id="browse-title">Choose by Category</h2>
      </div>
      <div className="browse-grid">
        {tiles.map(({ id: category, label }) => {
          const item = productsFor(products, category)[0];
          if (!item) return null;
          return (
            <Link href={collectionPath(category, collections)} key={category} className="category-tile" data-reveal>
              <span className="category-photo"><Image src={item.image} unoptimized={isUploadedPhoto(item.image)} alt="" fill loading="lazy" sizes="(max-width: 650px) 45vw, 20vw" /></span>
              <span className="category-label">{titles.get(category) ?? label}<ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" /></span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
