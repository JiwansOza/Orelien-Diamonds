import type { Product, Variant } from "../lib/catalog";

type SeedVariant = Omit<Variant, "availableSizes">;
type SeedProduct = Omit<Product, "variants" | "photos" | "seoTitle" | "seoDescription"> & { variants: [SeedVariant, ...SeedVariant[]] };

const ringSizes = {
  label: "Ring size",
  values: ["48", "50", "52", "54", "56", "58", "60"],
  note: "EU sizes indicate the ring’s inner circumference in millimetres.",
} as const;

// Concept configurations and prices for the private catalogue review.
export const demoProducts: SeedProduct[] = [
  {
    id: "aurelia", slug: "aurelia-solitaire", name: "Aurelia Solitaire", category: "engagement",
    group: "Engagement ring", image: "/images/solitaire.webp", alt: "Yellow gold solitaire engagement ring on limestone",
    description: "A round lab-grown diamond sits above a polished band in an open prong setting. The raised setting lets you see the stone from the side.",
    bespokeConcept: true, sizes: ringSizes,
    variants: [
      { metal: "14K yellow gold", shape: "Round brilliant", carat: 0.75, price: { INR: 98000, USD: 1120, GBP: 880 } },
      { metal: "14K yellow gold", shape: "Round brilliant", carat: 1, price: { INR: 124000, USD: 1420, GBP: 1120 } },
      { metal: "18K white gold", shape: "Round brilliant", carat: 1, price: { INR: 138000, USD: 1580, GBP: 1240 } },
      { metal: "18K white gold", shape: "Oval", carat: 1, price: { INR: 145000, USD: 1660, GBP: 1310 } },
    ],
  },
  {
    id: "celeste", slug: "celeste-bow-pendant", name: "Céleste Bow Pendant", category: "necklaces",
    group: "Necklace", image: "/images/pendant.webp", alt: "Diamond bow pendant and fine gold chain on ivory linen",
    description: "A diamond-set bow sits at the centre of a slender gold chain, designed to sit close to the collarbone.",
    sizes: { label: "Chain length", values: ["40 cm", "45 cm"], note: "Measure a favourite necklace end to end to compare lengths." },
    variants: [
      { metal: "14K yellow gold", shape: "Round brilliant", carat: 0.3, price: { INR: 64000, USD: 735, GBP: 575 } },
      { metal: "14K rose gold", shape: "Round brilliant", carat: 0.3, price: { INR: 64000, USD: 735, GBP: 575 } },
    ],
  },
  {
    id: "linea", slug: "linea-baguette-bracelet", name: "Linea Baguette Bracelet", category: "bracelets",
    group: "Bracelet", image: "/images/bracelet.webp", alt: "Baguette diamond tennis bracelet in yellow gold",
    description: "A line of baguette-cut lab-grown diamonds follows the wrist. Their straight facets give the bracelet a clean, geometric profile.",
    bespokeConcept: true,
    sizes: { label: "Bracelet length", values: ["16 cm", "17 cm", "18 cm"], note: "Measure around your wrist, then compare with a bracelet you find comfortable." },
    variants: [
      { metal: "14K yellow gold", shape: "Baguette", carat: 1.5, price: { INR: 146000, USD: 1670, GBP: 1310 } },
      { metal: "18K white gold", shape: "Baguette", carat: 1.5, price: { INR: 164000, USD: 1880, GBP: 1475 } },
    ],
  },
  {
    id: "lumiere", slug: "lumiere-diamond-studs", name: "Lumière Diamond Studs", category: "earrings",
    group: "Earrings", image: "/images/studs.webp", alt: "White gold round diamond stud earrings on pale stone",
    description: "A matching pair of round lab-grown diamonds in white-gold prong settings. The listed total diamond weight is for the pair.",
    variants: [
      { metal: "14K white gold", shape: "Round brilliant", carat: 0.5, price: { INR: 56000, USD: 640, GBP: 500 } },
      { metal: "14K white gold", shape: "Round brilliant", carat: 0.75, price: { INR: 78000, USD: 895, GBP: 700 } },
    ],
  },
  {
    id: "eternelle", slug: "eternelle-bands", name: "Éternelle Bands", category: "bands",
    group: "Wedding bands", image: "/images/bands.webp", alt: "Yellow gold and diamond wedding bands on travertine",
    description: "A lab-grown diamond wedding band shown alongside a polished gold band for styling inspiration. The demo configuration is for the diamond band.",
    sizes: ringSizes,
    variants: [
      { metal: "14K white gold", shape: "Round brilliant", carat: 0.35, price: { INR: 85000, USD: 975, GBP: 765 } },
      { metal: "18K yellow gold", shape: "Round brilliant", carat: 0.35, price: { INR: 99000, USD: 1135, GBP: 890 } },
    ],
  },
];

export function demoStock(productId: string, shape: string, size: string) {
  return productId === "aurelia" && shape === "Oval" && size === "60" ? 0 : 12;
}
