import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GuidePage } from "@/components/guide-page";
import { media } from "@/lib/media";

export const metadata: Metadata = {
  title: "Craftsmanship | Orelien Diamonds",
  description: "Explore the role of the diamond, setting and finish in Orelien’s approach to fine jewellery.",
};

export default function Craftsmanship() {
  return (
    <GuidePage title="Craftsmanship" intro="The diamond, setting and finish each affect how a piece looks and feels when worn.">
      <div className="article-photo"><Image src={media.craft} alt="Jeweller examining a diamond with fine tweezers" fill
        sizes="(max-width: 720px) 94vw, 680px" /></div>
      <section><h2>The stone</h2><p>The proportions of the diamond help guide the setting. A stone’s outline, depth and dimensions inform its place in the finished piece.</p></section>
      <section><h2>The setting</h2><p>Prongs and bezels hold and frame a stone differently. Consider its height, how it sits against the hand and how much of the stone the setting shows.</p><Link href="/education#anatomy" className="text-link">Explore ring anatomy</Link></section>
      <section><h2>The finish</h2><p>Metal colour and surface finish change the way the piece catches the light. In a bespoke design, those decisions can be reviewed with the proportions before manufacture.</p><Link href="/bespoke" className="text-link">Explore bespoke jewellery</Link></section>
    </GuidePage>
  );
}
