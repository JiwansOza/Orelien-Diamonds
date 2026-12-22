"use client";

import { useState } from "react";
import { formatCarat, formatPrice, type Product } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import { usePreview } from "./preview-provider";

const blankFilters = { metal: "", shape: "", carat: "", price: "", sort: "featured" };
const budget = { INR: 100000, USD: 1200, GBP: 950 };

export function CatalogueGrid({ items }: { items: Product[] }) {
  const [filters, setFilters] = useState(blankFilters);
  const { preferences: { currency, country }, showCommercialDetails } = usePreview();
  const variants = items.flatMap((item) => item.variants);
  const metals = [...new Set(variants.map((variant) => variant.metal))].sort();
  const shapes = [...new Set(variants.map((variant) => variant.shape))].sort();
  const carats = [...new Set(variants.map((variant) => variant.carat))].sort((a, b) => a - b);
  const isFiltered = filters.metal || filters.shape || filters.carat || filters.price || filters.sort !== "featured";
  const limit = budget[currency];
  const budgetText = formatPrice(budget, currency, country);

  const matching = items.flatMap((product) => {
    const choices = product.variants.filter((variant) =>
      (!filters.metal || variant.metal === filters.metal) &&
      (!filters.shape || variant.shape === filters.shape) &&
      (!filters.carat || variant.carat === Number(filters.carat)) &&
      (!filters.price || (filters.price === "under" ? variant.price[currency] <= limit : variant.price[currency] > limit)),
    );
    if (!choices.length) return [];
    const startingVariant = choices.reduce((lowest, option) => option.price[currency] < lowest.price[currency] ? option : lowest);
    return [{ product, startingVariant }];
  });

  if (filters.sort === "price-low" || filters.sort === "price-high") {
    const direction = filters.sort === "price-low" ? 1 : -1;
    matching.sort((a, b) => direction * (a.startingVariant.price[currency] - b.startingVariant.price[currency]));
  } else if (filters.sort === "name") {
    matching.sort((a, b) => a.product.name.localeCompare(b.product.name));
  }

  const fields = [
    { key: "metal", label: "Metal", options: [["", "Any metal"], ...metals.map((metal) => [metal, metal])] },
    { key: "shape", label: "Diamond shape", options: [["", "Any shape"], ...shapes.map((shape) => [shape, shape])] },
    { key: "carat", label: "Total carat weight", options: [["", "Any weight"], ...carats.map((carat) => [String(carat), formatCarat(carat)])] },
    { key: "price", label: "Price", options: [["", "Any price"], ["under", `Up to ${budgetText}`], ["over", `Above ${budgetText}`]] },
    { key: "sort", label: "Sort by", options: [["featured", "Featured"], ["price-low", "Price: low to high"], ["price-high", "Price: high to low"], ["name", "Name: A to Z"]] },
  ] as const;

  return (
    <div className="catalogue-list">
      <fieldset className={showCommercialDetails ? "catalogue-filters" : "catalogue-filters catalogue-filters-without-price"}>
        <legend className="sr-only">Filter and sort collection</legend>
        {fields.filter(({ key }) => showCommercialDetails || key !== "price").map(({ key, label, options }) => (
          <label key={key} className="catalogue-field">
            <span>{label}</span>
            <select value={filters[key]} onChange={(event) => setFilters({ ...filters, [key]: event.target.value })}>
              {options.filter(([value]) => showCommercialDetails || !value.startsWith("price-")).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </label>
        ))}
      </fieldset>
      <div className="catalogue-summary">
        <p role="status">{matching.length} {matching.length === 1 ? "piece" : "pieces"}</p>
        {isFiltered &&
          <button type="button" className="text-link" onClick={() => setFilters(blankFilters)}>Reset filters and sort</button>}
      </div>
      {matching.length ? (
        <div className="product-grid catalogue-grid" aria-label="Collection results">
          {matching.map(({ product, startingVariant }) => (
            <ProductCard key={product.id} product={product} startingVariant={startingVariant} allowComparison sizes="(max-width: 720px) 47vw, 32vw" />
          ))}
        </div>
      ) : <p className="catalogue-empty">No pieces match these filters.</p>}
    </div>
  );
}
