import type { Metadata } from "next";
import Link from "next/link";
import { GuidePage } from "@/components/guide-page";
import { PrivacyControls } from "@/components/privacy-controls";
import { measurementId } from "@/lib/site-release";

export const metadata: Metadata = {
  title: "Privacy Choices | Orelien Diamonds",
  description: "Read how the preview stores preferences and handles enquiries, and manage your choices.",
};

export default function PrivacyPage() {
  const analyticsConfigured = Boolean(measurementId());
  return (
    <GuidePage title="Privacy choices" intro="How this preview uses the information you enter and the preferences you save.">
      <section><h2>Information you provide</h2><p>When online enquiries are available, we store the details you submit and a reference so the team can review and respond to your enquiry. Do not include payment details in an enquiry.</p><Link href="/contact" className="text-link">Contact the team</Link></section>
      <section><h2>Information on this device</h2><p>The site uses your browser’s storage for your region, bag, wishlist, comparison and privacy choices. A sign-in session is only used for the admin area.</p>
        {analyticsConfigured && <p>If you allow optional analytics, Google Analytics measures use of the storefront. You can disable it below.</p>}
        <PrivacyControls analyticsConfigured={analyticsConfigured} />
      </section>
    </GuidePage>
  );
}
