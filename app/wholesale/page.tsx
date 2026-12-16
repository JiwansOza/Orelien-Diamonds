import type { Metadata } from "next";
import Link from "next/link";
import { EnquirySection } from "@/components/enquiry-section";
import { SiteFrame } from "@/components/site-frame";

export const metadata: Metadata = {
  title: "Wholesale & Trade | Orelien Diamonds",
  description: "Enquire about lab-grown diamonds and finished jewellery for your business.",
};

export default function Wholesale() {
  return (
    <SiteFrame>
      <article className="page-wrap article-layout">
        <h1>Wholesale &amp; Trade</h1>
        <p>Tell us what you’re sourcing, the quantity you need and your target delivery window.</p>
        <Link href="/contact" className="text-link">Business contacts</Link>
        <EnquirySection kind="WHOLESALE" />
        <Link className="text-link" href="/private-label">Explore private-label manufacturing</Link>
      </article>
    </SiteFrame>
  );
}
