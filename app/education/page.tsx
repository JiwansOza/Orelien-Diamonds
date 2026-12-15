import type { Metadata } from "next";
import Image from "next/image";
import { SiteFrame } from "@/components/site-frame";
import { media } from "@/lib/media";

export const metadata: Metadata = { title: "Diamond Education | Orelien Diamonds", description: "Understand clarity, the parts of a diamond ring and the relationship between carat weight and face-up size." };

export default function Education() {
  return (
    <SiteFrame>
      <article className="page-wrap article-layout">
        <p className="eyebrow">The Orelien Guide</p><h1>Know your diamond.</h1>
        <section id="clarity"><h2>Diamond clarity</h2><p>Clarity grades describe the presence of inclusions within a diamond and blemishes on its surface. A trained grader examines these features at <span className="numeric">10×</span> magnification. Their number, size, position, relief and nature affect the grade.</p><p>The GIA scale runs from Flawless (FL) through Internally Flawless (IF), Very Very Slightly Included (VVS1–VVS2), Very Slightly Included (VS1–VS2), Slightly Included (SI1–SI2) and Included (I1–I3).</p></section>
        <section id="anatomy"><h2>Anatomy of a Diamond Ring</h2>
          <div className="article-photo anatomy-photo"><Image src="/images/solitaire.webp" alt="Solitaire diamond ring with prongs around the centre stone and a simple polished band" fill sizes="(max-width: 720px) 94vw, 680px" /></div>
          <dl><dt>Centre stone</dt><dd>The main diamond mounted in the ring.</dd><dt>Prongs</dt><dd>Small metal claws that hold the stone in this style of setting.</dd><dt>Band or shank</dt><dd>The part of the ring that circles the finger.</dd></dl>
        </section>
        <section id="sizes"><h2>Diamond Sizes Guide</h2>
          <div className="article-photo"><Image src={media.sizes} alt="Hand wearing solitaire rings with visibly different stone diameters, for illustration" fill sizes="(max-width: 720px) 94vw, 680px" /></div>
          <p>One carat equals <span className="numeric">0.20 grams</span>. Carat measures weight. Face-up size also depends on shape and proportions, so two diamonds of the same weight can look different on the hand. Compare the millimetre measurements in the grading report.</p>
        </section>
      </article>
    </SiteFrame>
  );
}
