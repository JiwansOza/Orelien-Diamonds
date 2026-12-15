import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SiteFrame } from "@/components/site-frame";
import { media } from "@/lib/media";

export const metadata: Metadata = {
  title: "About Us | Orelien Diamonds",
  description: "Meet Orelien Diamonds and explore our approach to lab-grown diamond jewellery and bespoke design.",
};

export default function AboutPage() {
  return (
    <SiteFrame>
      <div className="page-wrap about-page">
        <Breadcrumbs current="About Us" />
        <section className="about-hero" aria-labelledby="about-title">
          <div className="about-intro editorial-text">
            <h1 id="about-title">About Orelien Diamonds</h1>
            <p>We design fine lab-grown diamond jewellery for the pieces you reach for often and the moments you want to remember.</p>
            <Link className="outline-button" href="/collections">Explore the collections</Link>
          </div>
          <div className="editorial-photo">
            <Image src={media.craft} alt="Jeweller examining a diamond with precision tweezers" fill preload
              sizes="(max-width: 720px) 94vw, 48vw" />
          </div>
        </section>

        <section className="about-approach" aria-labelledby="approach-title">
          <h2 id="approach-title">From diamond to fine jewellery</h2>
          <p>Our approach starts with the stone. Its shape, the way the setting holds it, and the finish of the metal all shape how the piece looks and feels when worn.</p>
          <div className="about-links">
            <div>
              <h3>Know your diamond</h3>
              <p>Explore how clarity, shape and size change what you see in a diamond.</p>
              <Link className="text-link" href="/education">Read the diamond guide <ArrowUpRight aria-hidden="true" size={15} /></Link>
            </div>
            <div>
              <h3>Make it yours</h3>
              <p>Bring a stone, a sketch or an occasion to start a bespoke jewellery brief.</p>
              <Link className="text-link" href="/bespoke">Explore bespoke jewellery <ArrowUpRight aria-hidden="true" size={15} /></Link>
            </div>
          </div>
        </section>
      </div>
    </SiteFrame>
  );
}
