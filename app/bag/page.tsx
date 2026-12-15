import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ShoppingBagPage } from "@/components/shopping-bag";
import { SiteFrame } from "@/components/site-frame";

export const metadata: Metadata = { title: "Shopping Bag | Orelien Diamonds" };

export default function BagPage() {
  return (
    <SiteFrame>
      <div className="page-wrap catalog-page shopping-bag">
        <Breadcrumbs current="Shopping bag" />
        <h1>Your shopping bag</h1>
        <ShoppingBagPage />
      </div>
    </SiteFrame>
  );
}
