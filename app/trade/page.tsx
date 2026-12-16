import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/guide-page";

export const metadata: Metadata = {
  title: "Trade & Private Label | Orelien Diamonds",
  description: "Explore wholesale, loose lab-grown diamond and private-label jewellery enquiries.",
};

export default function Trade() {
  return (
    <GuidePage title="Trade & private label" intro="Choose the enquiry that fits your brief, from loose diamonds and bulk supply to a private-label collection.">
      <section><h2>Wholesale and loose diamonds</h2><p>Share the shapes, specifications, quantities and timing you need for a quotation.</p><Link className="text-link" href="/wholesale">Explore wholesale</Link></section>
      <section><h2>Private-label development</h2><p>Discuss design files, samples, target quantities and manufacturing requirements for your collection.</p><Link className="text-link" href="/private-label">Explore private label</Link></section>
      <section><h2>Business contacts</h2><Link className="text-link" href="/contact">Contact Orelien</Link></section>
    </GuidePage>
  );
}
