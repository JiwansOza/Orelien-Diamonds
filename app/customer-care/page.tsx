import type { Metadata } from "next";
import Link from "next/link";
import { BusinessContact } from "@/components/business-contact";
import { SiteFrame } from "@/components/site-frame";

export const metadata: Metadata = { title: "Customer Care | Orelien Diamonds" };

export default function CustomerCare() {
  return (
    <SiteFrame>
      <article className="page-wrap article-layout">
        <h1>Customer care.</h1>
        <section id="contact"><h2>Contact</h2><BusinessContact /></section>
        <section id="policies"><h2>Policies</h2><p>Shipping, returns, privacy and terms will be published once approved.</p></section>
        <section id="localization"><h2>Country, language & currency</h2><p>Use the globe button in the header to choose your preview country and display currency. This preview uses UK English.</p><Link className="text-link" href="/currency-guide">Currency guide</Link></section>
        <section id="wholesale"><h2>Wholesale enquiries</h2><Link className="text-link" href="/wholesale#enquiry">Open the wholesale enquiry form</Link></section>
        <section id="private-label"><h2>Private-label enquiries</h2><Link className="text-link" href="/private-label#enquiry">Open the private-label enquiry form</Link></section>
      </article>
    </SiteFrame>
  );
}
