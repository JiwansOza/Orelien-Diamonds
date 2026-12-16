import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/guide-page";

export const metadata: Metadata = {
  title: "Policies & Jewellery Care | Orelien Diamonds",
  description: "Read jewellery care guidance and the current status of delivery, returns, warranties and terms.",
};

export default function Policies() {
  return (
    <GuidePage title="Policies" intro="This storefront is a preview. Order terms and service policies will be published when approved.">
      <section id="terms"><h2>Terms and conditions</h2><p>Catalogue prices and availability shown in this preview are for demonstration. Submitting an enquiry does not create an order.</p></section>
      <section id="shipping"><h2>Shipping and duties</h2><p>Delivery destinations, timeframes, fees and any applicable taxes or duties will be published before ordering opens.</p></section>
      <section id="returns"><h2>Returns, refunds and warranty</h2><p>Approved return eligibility, refund terms and warranty coverage will be published before ordering opens.</p></section>
      <section id="care"><h2>Jewellery care</h2><p>Store pieces separately to reduce scratching. Remove rings before swimming or using harsh chemicals. Ask a jeweller to check a setting if a stone moves or a prong catches.</p></section>
      <section><h2>Privacy</h2><Link href="/privacy" className="text-link">Read the preview privacy notice</Link></section>
    </GuidePage>
  );
}
