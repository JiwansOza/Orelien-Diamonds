import type { NextConfig } from "next";

const previewHost = process.env.ORELIEN_PREVIEW_HOST;

const config: NextConfig = {
  allowedDevOrigins: previewHost ? ["127.0.0.1", previewHost] : ["127.0.0.1"],
  experimental: { serverActions: { allowedOrigins: previewHost ? [previewHost] : [], bodySizeLimit: "9mb" } },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }, {
      source: "/admin/:path*",
      headers: [
        { key: "Cache-Control", value: "private, no-store" },
        { key: "Referrer-Policy", value: "no-referrer" },
      ],
    }];
  },
  devIndicators: false,
  poweredByHeader: false,
  images: { formats: ["image/webp", "image/avif"] },
};

export default config;
