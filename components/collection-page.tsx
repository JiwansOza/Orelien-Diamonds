import Image from "next/image";
import Link from "next/link";
import { categories, collectionPath, productsFor, type Collection, isUploadedPhoto } from "@/lib/catalog";
import { getCatalogue } from "@/lib/catalogue-server";
import { media } from "@/lib/media";
import { Breadcrumbs } from "./breadcrumbs";
import { CatalogueGrid } from "./catalogue-grid";
import { SiteFrame } from "./site-frame";

export async function CollectionPage({ collection }: { collection: Collection }) {
  const items = productsFor(await getCatalogue(), collection.id);
  const editorial = collection.id === "all" || collection.id === "custom";
  const item = items[0];
  return (
    <SiteFrame>
      <div className="page-wrap catalog-page">
        <Breadcrumbs parents={collection.id === "all" ? [] : [{ href: "/collections", label: "Collections" }]}
          current={collection.id === "all" ? "Collections" : collection.label} />
        <header className="catalogue-hero">
          <div className="catalogue-hero-copy">
            <p className="eyebrow">Orelien Collections</p>
            <h1>{collection.title}{collection.id === "all" && <em>Made to be worn.</em>}</h1>
            <p>{collection.description}</p>
          </div>
          <div className={`catalogue-hero-photo${editorial || !item ? "" : " catalogue-hero-photo-product"}`}>
            <Image src={editorial || !item ? media.sizes : item.image} unoptimized={Boolean(!editorial && item && isUploadedPhoto(item.image))}
              alt={editorial || !item ? "Three solitaire diamond rings worn on a hand against ivory silk" : item.alt}
              fill preload sizes="(max-width: 700px) 92vw, 47vw" />
          </div>
        </header>
        <section className="catalogue-section" aria-label="Collections">
          <nav className="catalogue-categories" aria-label="Jewellery categories">
            {categories.map(({ id, label }) => (
              <Link key={id} href={collectionPath(id)} aria-current={id === collection.id ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          <CatalogueGrid key={collection.id} items={items} />
        </section>
      </div>
    </SiteFrame>
  );
}
