import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/collection-page";
import { categories } from "@/lib/catalog";

const available = categories.filter(({ slug }) => slug !== "");
type Props = PageProps<"/collections/[category]">;

export const dynamicParams = false;

export function generateStaticParams() {
  return available.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const collection = available.find(({ slug }) => slug === category);
  if (!collection) notFound();
  return { title: `${collection.title} | Orelien Diamonds`, description: collection.description };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const collection = available.find(({ slug }) => slug === category);
  if (!collection) notFound();
  return <CollectionPage collection={collection} />;
}
