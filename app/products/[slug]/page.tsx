import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProductCard } from "@/components/product-card";
import { ProductConfiguration } from "@/components/product-configuration";
import { ProductGallery } from "@/components/product-gallery";
import { SiteFrame } from "@/components/site-frame";
import { collectionPath, productPath } from "@/lib/catalog";
import { getCatalogue, getCollections } from "@/lib/catalogue-server";
import { siteOrigin } from "@/lib/site-release";

type Props = PageProps<"/products/[slug]">;

async function getProduct(params: Props["params"]) {
  const { slug } = await params;
  const product = (await getCatalogue()).find((item) => item.slug === slug);
  if (!product) notFound();
  return product;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(params);
  return { title: product.seoTitle ?? `${product.name} | Orelien Diamonds`, description: product.seoDescription ?? product.description, ...(siteOrigin() ? { alternates: { canonical: productPath(product) } } : {}) };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct(params);
  const [catalogue, collections] = await Promise.all([getCatalogue(), getCollections()]);
  const categoryLabel = collections.find(({ id }) => id === product.category)?.label ?? product.group;
  const others = catalogue.filter((item) => item.id !== product.id);
  const related = [...others.filter((item) => item.category === product.category), ...others.filter((item) => item.category !== product.category)].slice(0, 3);
  const origin = siteOrigin();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: "Orelien Diamonds" },
    category: categoryLabel,
    ...(origin ? { image: new URL(product.image, origin).href, url: new URL(productPath(product), origin).href } : {}),
  };

  return (
    <SiteFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <div className="page-wrap catalog-page">
        <Breadcrumbs parents={[
          { href: "/collections", label: "Collections" },
          { href: collectionPath(product.category, collections), label: categoryLabel },
        ]} current={product.name} />
        <div className="detail-layout">
          <ProductGallery product={product} />
          <section className="detail-copy" data-reveal aria-labelledby="product-title">
            <p className="eyebrow">{product.group}</p>
            <h1 id="product-title">{product.name}</h1>
            <p className="detail-description">{product.description}</p>
            <ProductConfiguration product={product} />
          </section>
        </div>
        <section className="detail-information" data-reveal aria-label="Product information">
          <details>
            <summary>Diamond specifications</summary>
            <p>The total weight in each demo configuration refers to the diamonds in the piece. Stone count, measurements, grading and any report will be confirmed against approved product records.</p>
            <Link href="/education" className="text-link">Explore diamond education</Link>
          </details>
          <details>
            <summary>Delivery &amp; care</summary>
            <p>Approved delivery estimates, duties, returns and care instructions will be published before orders open.</p>
            <Link href="/policies#care" className="text-link">Customer care</Link>
          </details>
        </section>
        <section className="detail-related" aria-labelledby="related-title">
          <h2 id="related-title" data-reveal>Explore more jewellery</h2>
          <div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div>
          <Link href="/collections" className="text-link">View all collections</Link>
        </section>
      </div>
    </SiteFrame>
  );
}
