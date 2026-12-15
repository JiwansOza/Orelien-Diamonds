import type { Metadata } from "next";
import { CollectionPage } from "@/components/collection-page";
import { categories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Fine Jewellery Collections | Orelien Diamonds",
  description: categories[0].description,
};

export default function Collections() {
  return <CollectionPage collection={categories[0]} />;
}
