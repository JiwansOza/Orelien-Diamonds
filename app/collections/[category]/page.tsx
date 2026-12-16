import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/collection-page";
import { getCollections } from "@/lib/catalogue-server";

type Props = PageProps<"/collections/[category]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const collection = (await getCollections()).find(({ slug }) => slug === category);
  if (!collection) notFound();
  return { title: `${collection.title} | Orelien Diamonds`, description: collection.description };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const collection = (await getCollections()).find(({ slug }) => slug === category);
  if (!collection) notFound();
  return <CollectionPage collection={collection} />;
}
