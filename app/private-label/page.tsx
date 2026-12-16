import type { Metadata } from "next";
import Link from "next/link";
import { EnquirySection } from "@/components/enquiry-section";
import { SiteFrame } from "@/components/site-frame";

export const metadata: Metadata = {
  title: "Private Label Manufacturing | Orelien Diamonds",
  description: "Enquire about sampling and jewellery manufacturing for your brand.",
};

export default function PrivateLabel() {
  return (
    <SiteFrame>
      <article className="page-wrap article-layout">
        <h1>Private Label</h1>
        <p>Share your collection brief, sample requirements and expected production volume.</p>
        <Link href="/contact" className="text-link">Business contacts</Link>
        <EnquirySection kind="PRIVATE_LABEL" />
        <Link className="text-link" href="/wholesale">Explore wholesale enquiries</Link>
      </article>
    </SiteFrame>
  );
}
