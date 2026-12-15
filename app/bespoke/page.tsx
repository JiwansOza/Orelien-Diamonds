import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BusinessContact } from "@/components/business-contact";
import { EnquirySection } from "@/components/enquiry-section";
import { SiteFrame } from "@/components/site-frame";
import { media } from "@/lib/media";

export const metadata: Metadata = {
  title: "Bespoke Jewellery | Orelien Diamonds",
  description: "Create a piece of lab-grown diamond jewellery with Orelien, from your first conversation to the finished piece.",
};

const process = [
  { title: "Talk through your idea", detail: "Bring a sketch, a reference or an occasion. Tell us what you want to wear and how you want it to feel." },
  { title: "Choose the diamond and metal", detail: "Discuss diamond shapes, settings and finishes to find a combination that suits your piece." },
  { title: "Agree the budget", detail: "Review the proposed materials and the quotation before detailed design begins." },
  { title: "Approve the CAD design", detail: "Review the computer-aided design, including the proportions and placement of the stone, before giving approval." },
  { title: "Make and inspect the piece", detail: "The approved design moves into manufacture. The finished setting and details are checked before handover." },
  { title: "Arrange delivery", detail: "Agree the handover or delivery arrangements and receive care guidance for your jewellery." },
];

export default function Bespoke() {
  return (
    <SiteFrame>
      <div className="page-wrap bespoke-page">
        <Breadcrumbs current="Bespoke" />
        <section className="bespoke-hero" aria-labelledby="bespoke-heading">
          <div className="bespoke-intro">
            <h1 id="bespoke-heading">Bespoke jewellery.</h1>
            <p>Start with an occasion, a silhouette or a stone. We’ll help you turn that first idea into a piece of lab-grown diamond jewellery made for you.</p>
            <a className="outline-button" href="#contact">Contact us <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
          <div className="editorial-photo">
            <Image src={media.sizes} alt="Yellow gold solitaire rings worn on a hand" fill preload
              sizes="(max-width: 720px) 94vw, 48vw" />
          </div>
        </section>

        <section id="contact" className="bespoke-contact" aria-labelledby="bespoke-contact-title">
          <div>
            <h2 id="bespoke-contact-title">Contact us</h2>
            <p>Tell us what you have in mind or ask about arranging a consultation.</p>
          </div>
          <BusinessContact />
        </section>

        <section className="bespoke-process" aria-labelledby="bespoke-process-title">
          <h2 id="bespoke-process-title">From the first conversation to your piece</h2>
          <ol>
            {process.map(({ title, detail }) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}
          </ol>
        </section>

        <EnquirySection kind="BESPOKE" />
      </div>
    </SiteFrame>
  );
}
