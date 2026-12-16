export const categories = [
  { id: "all", label: "All Products", slug: "", title: "Fine jewellery", description: "Explore lab-grown diamond jewellery by category, metal and diamond shape." },
  { id: "custom", label: "Custom Designs", slug: "custom-designs", title: "Custom designs", description: "Explore concepts that can inspire a bespoke jewellery brief." },
  { id: "earrings", label: "Earrings", slug: "earrings", title: "Diamond earrings", description: "Explore lab-grown diamond earrings for everyday wear." },
  { id: "engagement", label: "Engagement Rings", slug: "engagement-rings", title: "Engagement rings", description: "Explore solitaire concepts for a lab-grown diamond engagement ring." },
  { id: "bands", label: "Wedding Bands", slug: "wedding-bands", title: "Wedding bands", description: "Explore polished gold and lab-grown diamond band concepts." },
  { id: "necklaces", label: "Necklaces", slug: "necklaces", title: "Necklaces & pendants", description: "Explore fine chains and lab-grown diamond pendants." },
  { id: "bracelets", label: "Bracelets", slug: "bracelets", title: "Diamond bracelets", description: "Explore lab-grown diamond bracelet concepts in different gold finishes." },
] as const;

export type Collection = { id: string; label: string; slug: string; title: string; description: string };
export type Category = string;
export type Currency = "INR" | "USD" | "GBP";
export type Country = "India" | "United States" | "United Kingdom";
type DemoPrice = Record<Currency, number>;

export type Variant = {
  metal: string;
  shape: string;
  carat: number;
  price: DemoPrice;
  availableSizes: string[];
  stoneCount?: number | null;
  measurements?: string | null;
  grade?: string | null;
  gradingReportUrl?: string | null;
  leadTime?: string | null;
  madeToOrder?: boolean;
};

type SizeOptions = { label: string; values: readonly string[]; note: string };

export type ProductPhotoView = { image: string; alt: string };

export function isUploadedPhoto(image: string) {
  return image.startsWith("/media/products/");
}

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  group: string;
  image: string;
  alt: string;
  photos?: ProductPhotoView[];
  description: string;
  bespokeConcept?: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  variants: [Variant, ...Variant[]];
  sizes?: SizeOptions;
};

export const categoryTiles: { category: Exclude<Category, "all" | "custom">; title: string }[] = [
  { category: "engagement", title: "Rings" }, { category: "earrings", title: "Earrings" },
  { category: "necklaces", title: "Necklaces & pendants" }, { category: "bracelets", title: "Bracelets" },
  { category: "bands", title: "Wedding bands" },
];

export const countries: Country[] = ["India", "United States", "United Kingdom"];
export const currencies: Currency[] = ["INR", "USD", "GBP"];

export function collectionPath(category: Category, available: readonly Collection[] = categories) {
  const slug = available.find((collection) => collection.id === category)?.slug;
  return slug ? `/collections/${slug}` : "/collections";
}

export function productPath(product: Pick<Product, "slug">) {
  return `/products/${product.slug}`;
}

export function productsFor(products: Product[], category: Category) {
  if (category === "all") return products;
  return products.filter((product) => category === "custom" ? product.bespokeConcept : product.category === category);
}

export function formatCarat(carat: number) {
  return `${carat.toFixed(2)} ct`;
}

export function formatPrice(price: DemoPrice, currency: Currency, country: Country) {
  return formatAmount(price[currency], currency, country);
}

export function formatAmount(amount: number, currency: Currency, country: Country) {
  const locales: Record<Country, string> = { India: "en-IN", "United States": "en-US", "United Kingdom": "en-GB" };
  return new Intl.NumberFormat(locales[country], { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
}
