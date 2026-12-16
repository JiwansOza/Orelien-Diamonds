import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GuidePage } from "@/components/guide-page";
import { media } from "@/lib/media";

export const metadata: Metadata = {
  title: "Lab-grown Diamonds | Orelien Diamonds",
  description: "Understand lab-grown diamonds, explore shape and clarity, and learn what to look for in a grading report.",
};

export default function Diamonds() {
  return (
    <GuidePage title="Lab-grown diamonds" intro="Start with the way a diamond looks, then compare the details that make each stone distinct.">
      <div className="article-photo"><Image src={media.sizes} alt="Solitaire rings with different centre-stone sizes" fill
        sizes="(max-width: 720px) 94vw, 680px" /></div>
      <section>
        <h2>Shape, cut and clarity</h2>
        <p>Shape is the outline of the diamond. Cut describes how its facets and proportions interact with light. Clarity describes internal inclusions and surface blemishes.</p>
        <Link className="text-link" href="/education#clarity">Explore the diamond guide</Link>
      </section>
      <section>
        <h2>Compare weight and dimensions</h2>
        <p>Carat measures weight. For face-up size, compare the millimetre dimensions alongside shape and proportions. A grading report can identify the stone’s origin and documented characteristics.</p>
        <Link className="text-link" href="/education#sizes">Read the diamond size guide</Link>
        <Link className="text-link" href="/collections">Explore the collections</Link>
      </section>
    </GuidePage>
  );
}
