import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/guide-page";

export const metadata: Metadata = {
  title: "Help | Orelien Diamonds",
  description: "Find help with ring sizing, comparing jewellery, caring for a piece and submitting a bespoke brief.",
};

export default function Help() {
  return (
    <GuidePage title="Help" intro="Find guidance on sizing, comparing pieces and sending an enquiry.">
      <section><h2>Choosing a piece</h2>
        <details><summary>How do I compare jewellery?</summary><p>Select Compare on two different products. The comparison panel then shows their metal, shape, carat weight and display price side by side.</p></details>
        <details><summary>How do I choose a ring size?</summary><p>Compare the inside circumference of a well-fitting ring or have your finger measured by a jeweller. <Link className="text-link" href="/ring-size-guide">Read the ring size guide</Link></p></details>
        <details><summary>Where are my saved pieces?</summary><p>Open the heart icon to see your wishlist. The bag and wishlist are saved in this browser.</p></details>
      </section>
      <section><h2>Enquiries and care</h2>
        <p>Include a reference image, preferred diamond and metal, and approximate budget in a bespoke brief. Keep the reference shown after submitting your enquiry.</p>
        <ul className="guide-links"><li><Link className="text-link" href="/contact">Contact us</Link></li><li><Link className="text-link" href="/policies#care">Jewellery care</Link></li><li><Link className="text-link" href="/currency-guide">Currency guide</Link></li></ul>
      </section>
    </GuidePage>
  );
}
