import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { BrowseCategories, Collection } from "@/components/collection";
import { HeroRing } from "@/components/hero-ring";
import { SiteFrame } from "@/components/site-frame";
import { getStorefrontContent } from "@/lib/catalogue-server";
import { media } from "@/lib/media";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getStorefrontContent();
  return {
    ...(content?.homepageTitle ? { title: content.homepageTitle } : {}),
    ...(content?.homepageDescription ? { description: content.homepageDescription } : {}),
  };
}

export default async function Home() {
  const content = await getStorefrontContent();
  return (
    <SiteFrame>
      <section className="campaign" aria-labelledby="hero-title">
        <div className="campaign-copy">
          <div data-reveal>
            <p className="eyebrow">Lab-grown diamond jewellery</p>
            <h1 id="hero-title"><span>PURE.</span> <span>ELEGANT.</span> <em>FOREVER.</em></h1>
            <p className="campaign-intro">{content?.homepageIntro ?? "Fine jewellery for the moments you make your own."}</p>
            <Link className="outline-button filled-button campaign-shop" href="/collections">
              Explore the collection <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="campaign-photo">
          <Image src={media.campaign} alt="Woman wearing a yellow gold solitaire ring and a diamond stud" fill preload
            fetchPriority="high" sizes="(max-width: 720px) 100vw, 59vw" />
        </div>
      </section>

      <BrowseCategories />
      <Collection />

      <section className="hero ring-feature" aria-labelledby="ring-feature-title">
        <div className="page-wrap hero-layout">
          <div className="hero-text" data-reveal>
            <h2 id="ring-feature-title">The solitaire, in every light.</h2>
            <p>See how a single stone catches the light as the ring turns.</p>
            <Link className="outline-button hero-shop" href="/collections/engagement-rings">
              Explore engagement rings <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="hero-visual">
            <Image src={media.ringStill} alt="Round solitaire diamond set in a polished gold ring" fill loading="lazy"
              sizes="(max-width: 720px) 94vw, 52vw" className="ring-still" />
            <HeroRing />
          </div>
          <p className="hero-scroll"><ArrowDown size={15} aria-hidden="true" /> Scroll to turn the ring</p>
        </div>
      </section>

      <section className="clarity" id="diamonds" aria-labelledby="clarity-title">
        <div className="page-wrap clarity-layout" data-reveal>
          <div>
            <p className="eyebrow">Diamond education</p>
            <h2 id="clarity-title">Clarity in every detail.</h2>
          </div>
          <div>
            <p>Clarity describes the presence of internal inclusions and surface blemishes. A trained grader assesses their size, position and visibility under <span className="numeric">10×</span> magnification.</p>
            <Link className="text-link" href="/education#clarity">View more <ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.5} /></Link>
          </div>
        </div>
      </section>

      <section className="heritage" id="heritage" aria-labelledby="heritage-title">
        <div className="page-wrap heritage-layout">
          <div className="editorial-photo" data-reveal data-scroll-photo><Image src={media.craft} alt="Jeweller examining a small diamond with precision tweezers" fill loading="lazy" sizes="(max-width: 720px) 94vw, 48vw" /></div>
          <div className="editorial-text" data-reveal>
            <p className="eyebrow">Our story</p>
            <h2 id="heritage-title">From diamond<br />to fine jewellery.</h2>
            <p>Orelien’s approach draws on Vraj Lase’s diamond-processing heritage. It pairs an understanding of the stone with an eye for jewellery made to be worn often.</p>
            <Link className="text-link" href="/about">Discover our approach <ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.5} /></Link>
          </div>
        </div>
      </section>

      <section className="section page-wrap education" aria-labelledby="education-title">
        <div className="section-head" data-reveal>
          <p className="eyebrow">The Orelien Guide</p>
          <h2 id="education-title">Know your diamond</h2>
        </div>
        <div className="education-grid">
          <Link href="/education#anatomy" className="education-card" data-reveal>
            <span className="education-photo anatomy-photo"><Image src="/images/solitaire.webp" alt="Round brilliant diamond ring showing a raised claw setting and plain band" fill loading="lazy" sizes="(max-width: 650px) 94vw, 48vw" /></span>
            <span className="education-copy"><span className="education-heading">Anatomy of a Diamond Ring</span><span>Centre stone, setting and band</span></span>
          </Link>
          <Link href="/education#sizes" className="education-card" data-reveal>
            <span className="education-photo"><Image src={media.sizes} alt="Three solitaire rings with different centre-stone sizes worn on a hand" fill loading="lazy" sizes="(max-width: 650px) 94vw, 48vw" /></span>
            <span className="education-copy"><span className="education-heading">Diamond Sizes Guide</span><span>Carat weight and visible size</span></span>
          </Link>
        </div>
      </section>

      <section className="bespoke" id="bespoke" aria-labelledby="bespoke-title">
        <div className="page-wrap bespoke-layout">
          <div className="editorial-text" data-reveal>
            <p className="eyebrow">Bespoke Jewellery</p>
            <h2 id="bespoke-title">A piece of<br />your story.</h2>
            <p>Begin with a stone, a sketch or an occasion. Explore the choices that make a piece yours, from the shape of the diamond to the finish of the metal.</p>
            <Link className="outline-button" href="/bespoke">Explore Bespoke</Link>
          </div>
          <div className="editorial-photo bespoke-photo" data-reveal data-scroll-photo><Image src={media.sizes} alt="Yellow gold solitaire diamond rings worn on a hand" fill loading="lazy" sizes="(max-width: 720px) 94vw, 54vw" /></div>
        </div>
      </section>

      <section className="section page-wrap trade" id="trade" aria-labelledby="trade-title">
        <div className="section-head" data-reveal>
          <h2 id="trade-title">Craftsmanship & trade</h2>
        </div>
        <div className="trade-grid">
          <article data-reveal id="craftsmanship"><h3>Craftsmanship</h3><p>Explore the details that shape a piece, from inspection of the stone to the choice of setting and finish.</p><Link className="text-link" href="/craftsmanship">Explore craftsmanship <ArrowUpRight size={15} aria-hidden="true" /></Link></article>
          <article data-reveal id="wholesale"><h3>Wholesale</h3><p>Trade discussions for lab-grown diamonds and finished fine jewellery.</p><Link className="text-link" href="/wholesale">Trade enquiries <ArrowUpRight size={15} aria-hidden="true" /></Link></article>
          <article data-reveal id="private-label"><h3>Private label</h3><p>Discuss a jewellery brief, sample development and manufacturing needs.</p><Link className="text-link" href="/private-label">Private-label enquiries <ArrowUpRight size={15} aria-hidden="true" /></Link></article>
        </div>
      </section>
    </SiteFrame>
  );
}
