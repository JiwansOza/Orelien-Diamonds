import { getStorefrontSnapshot } from "@/lib/catalogue-server";
import { getSocialLinks } from "@/lib/business-contact";
import { measurementId } from "@/lib/site-release";
import { StorefrontPreferences } from "./privacy-controls";
import Link from "next/link";
import { Brand, SiteHeader } from "./site-header";
import { RegionControl } from "./region-control";
import { ComparisonDrawer } from "./product-comparison";
import { ScrollReveal } from "./scroll-reveal";
import { PreviewProvider } from "./preview-provider";

export async function SiteFrame({ children }: { children: React.ReactNode }) {
  const socialLinks = getSocialLinks();
  const { products, collections, database } = await getStorefrontSnapshot();
  return (
    <PreviewProvider products={products} collections={collections}>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <SiteHeader />
      {database !== "connected" && <p className="storefront-preview-note">Storefront preview. Products, prices and stock shown are for demonstration.</p>}
      <main id="main-content" tabIndex={-1}>{children}</main>
      <ScrollReveal />
      <ComparisonDrawer />
      <StorefrontPreferences measurement={measurementId()} />
      <footer className="site-footer">
        <div className="page-wrap footer-grid">
          <div><Brand /><p>Lab-grown diamond jewellery and bespoke design.</p>
            {socialLinks.length > 0 && <nav aria-label="Social profiles">{socialLinks.map(({ label, href }) => <a key={label} href={href} rel="noreferrer">{label}</a>)}</nav>}
          </div>
          <nav aria-label="Collections and education">
            <h2>Discover</h2><Link href="/collections">Shop collections</Link><Link href="/education">Diamond education</Link><Link href="/#categories">Shop by category</Link>
          </nav>
          <nav aria-label="About and trade">
            <h2>Orelien</h2><Link href="/about">About us</Link><Link href="/bespoke">Bespoke</Link><Link href="/craftsmanship">Craftsmanship</Link><Link href="/trade">Trade & private label</Link>
          </nav>
          <nav aria-label="Customer care">
            <h2>Customer care</h2><Link href="/contact">Contact</Link><Link href="/policies">Policies</Link><Link href="/help">Help</Link><Link href="/privacy">Privacy choices</Link><RegionControl />
          </nav>
        </div>
        <div className="page-wrap footer-legal">© Orelien Diamonds</div>
      </footer>
    </PreviewProvider>
  );
}
