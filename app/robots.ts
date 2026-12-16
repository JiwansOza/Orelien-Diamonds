import type { MetadataRoute } from "next";
import { indexingEnabled, siteOrigin } from "@/lib/site-release";

export default function robots(): MetadataRoute.Robots {
  if (!indexingEnabled()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/bag", "/review"] },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
