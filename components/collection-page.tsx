import Image from "next/image";
import Link from "next/link";
import { collectionPath, productsFor, type Collection, isUploadedPhoto } from "@/lib/catalog";
import { getCatalogue, getCollections, getStorefrontContent } from "@/lib/catalogue-server";
import { categoryPhotography, media } from "@/lib/media";
import { Breadcrumbs } from "./breadcrumbs";
import { CatalogueGrid } from "./catalogue-grid";
import { SiteFrame } from "./site-frame";

export async function CollectionPage({ collection }: { collection: Collection }) {
  const [products, categories, content] = await Promise.all([getCatalogue(), getCollections(), getStorefrontContent()]);
  const items = productsFor(products, collection.id);
  const item = items[0];
  const categoryPhoto = categoryPhotography.get(collection.id);
  const displayItem = collection.id !== "all" && collection.id !== "custom" && !categoryPhoto ? item : undefined;
  const image = categoryPhoto?.src ?? displayItem?.image ?? media.sizes;
  return (
    <SiteFrame>
      <div className="page-wrap catalog-page">
        <Breadcrumbs parents={collection.id === "all" ? [] : [{ href: "/collections", label: "Collections" }]}
          current={collection.id === "all" ? "Collections" : collection.label} />
        <header className="catalogue-hero">
          <div className="catalogue-hero-copy" data-reveal>
            <p className="eyebrow">Orelien Collections</p>
            <h1>{collection.title}{collection.id === "all" && <em>Made to be worn.</em>}</h1>
            <p>{collection.description}</p>
          </div>
          <div className={`catalogue-hero-photo${displayItem ? " catalogue-hero-photo-product" : ""}`}>
            <Image src={image} unoptimized={isUploadedPhoto(image)}
              alt={categoryPhoto?.alt ?? displayItem?.alt ?? "Three solitaire diamond rings worn on a hand against ivory silk"}
              fill loading="eager" fetchPriority="high" sizes="(max-width: 700px) 92vw, 47vw" />
          </div>
        </header>
        <section className="catalogue-section" aria-label="Collections">
          <nav className="catalogue-categories" aria-label="Jewellery categories">
            {categories.map(({ id, label }) => (
              <Link key={id} href={collectionPath(id, categories)} aria-current={id === collection.id ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          {content?.collectionNote && <p className="collection-note">{content.collectionNote}</p>}
          <CatalogueGrid key={collection.id} items={items} />
        </section>
      </div>
    </SiteFrame>
  );
}
