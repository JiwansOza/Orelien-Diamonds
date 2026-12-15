import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EnquirySection } from "@/components/enquiry-section";
import { SiteFrame } from "@/components/site-frame";
import { media } from "@/lib/media";

export const metadata: Metadata = { title: "Bespoke Jewellery | Orelien Diamonds", description: "Explore the stages of a custom diamond jewellery design." };

export default function Bespoke() {
  return (
    <SiteFrame>
      <article className="page-wrap article-layout">
        <h1>Bespoke jewellery.</h1>
        <p>Start with an occasion, a silhouette or a stone. A bespoke brief can include a preferred metal, favourite diamond shape, design references, a budget and a timeline.</p>
        <a className="text-link" href="#enquiry">Start your enquiry</a>
        <div className="article-photo"><Image src={media.sizes} alt="Yellow gold solitaire rings worn on a hand" fill sizes="(max-width: 720px) 94vw, 680px" /></div>
        <section><h2>From brief to design</h2><p>Discuss your preferences, review a design and quotation, then approve the piece before production.</p><Link className="outline-button" href="/collections">Explore concept jewellery</Link></section>
        <EnquirySection kind="BESPOKE" />
      </article>
    </SiteFrame>
  );
}
