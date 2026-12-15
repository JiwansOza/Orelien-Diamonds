import { getCatalogue } from "@/lib/catalogue-server";
import { hasDatabase } from "@/lib/db";
import Link from "next/link";
import { Brand, SiteHeader } from "./site-header";
import { RegionControl } from "./region-control";
import { ComparisonDrawer } from "./product-comparison";
import { PreviewProvider } from "./preview-provider";

export async function SiteFrame({ children }: { children: React.ReactNode }) {
  const products = await getCatalogue();
  return (
    <PreviewProvider products={products}>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <SiteHeader />
      {!hasDatabase() && <p className="storefront-preview-note">Storefront preview. Products, prices and stock shown are for demonstration.</p>}
      <main id="main-content" tabIndex={-1}>{children}</main>
      <ComparisonDrawer />
      <footer className="site-footer">
        <div className="page-wrap footer-grid">
          <div><Brand /><p>Lab-grown diamond jewellery and bespoke design.</p></div>
          <nav aria-label="Collections and education">
            <h2>Discover</h2><Link href="/collections">Shop collections</Link><Link href="/education">Diamond education</Link><Link href="/#categories">Shop by category</Link>
          </nav>
          <nav aria-label="About and trade">
            <h2>Orelien</h2><Link href="/#heritage">About us</Link><Link href="/bespoke">Bespoke</Link><Link href="/#craftsmanship">Craftsmanship</Link><Link href="/#trade">Trade & private label</Link>
          </nav>
          <nav aria-label="Customer care">
            <h2>Customer care</h2><Link href="/customer-care#contact">Contact</Link><Link href="/customer-care#policies">Policies</Link><RegionControl />
          </nav>
        </div>
        <div className="page-wrap footer-legal">© Orelien Diamonds</div>
      </footer>
    </PreviewProvider>
  );
}
