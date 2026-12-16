import type { MetadataRoute } from "next";
import { getCatalogue, getCollections } from "@/lib/catalogue-server";
import { collectionPath, productPath } from "@/lib/catalog";
import { siteOrigin } from "@/lib/site-release";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin) return [];
  const [products, collections] = await Promise.all([getCatalogue(), getCollections()]);
  const paths = [
    "/", "/about", "/bespoke", "/diamonds", "/craftsmanship", "/education", "/contact", "/help",
    "/trade", "/wholesale", "/private-label", "/ring-size-guide", "/customer-care", "/currency-guide", "/policies", "/privacy",
    ...collections.map((collection) => collectionPath(collection.id, collections)),
    ...products.map(productPath),
  ];
  return [...new Set(paths)].map((path) => ({ url: new URL(path, origin).href }));
}
