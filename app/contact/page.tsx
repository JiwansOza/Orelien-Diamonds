import type { Metadata } from "next";
import Link from "next/link";
import { BusinessContact } from "@/components/business-contact";
import { GuidePage } from "@/components/guide-page";

export const metadata: Metadata = {
  title: "Contact | Orelien Diamonds",
  description: "Find contact information and the right route for bespoke, wholesale and private-label enquiries.",
};

export default function Contact() {
  return (
    <GuidePage title="Contact us" intro="Get in touch about a jewellery design, consultation or trade project.">
      <section><h2>Business contacts</h2><BusinessContact /></section>
      <section><h2>Enquiry forms</h2><ul className="guide-links">
        <li><Link className="text-link" href="/bespoke#enquiry">Bespoke enquiry</Link></li>
        <li><Link className="text-link" href="/wholesale#enquiry">Wholesale enquiry</Link></li>
        <li><Link className="text-link" href="/private-label#enquiry">Private-label enquiry</Link></li>
      </ul></section>
    </GuidePage>
  );
}
