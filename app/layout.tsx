import type { Metadata } from "next";
import localFont from "next/font/local";
import { indexingEnabled, siteOrigin } from "@/lib/site-release";
import "./globals.css";

const cormorant = localFont({
  src: [
    { path: "../fonts/cormorant-regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/cormorant-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = localFont({
  src: "../fonts/inter.woff2",
  variable: "--font-inter",
  display: "swap",
});

const origin = siteOrigin();

export const metadata: Metadata = {
  title: "Orelien Diamonds | Lab-grown diamond jewellery",
  description: "Explore Orelien Diamonds’ fine jewellery concepts, lab-grown diamond education and bespoke design.",
  robots: { index: indexingEnabled(), follow: indexingEnabled() },
  metadataBase: origin ? new URL(origin) : undefined,
  verification: process.env.ORELIEN_GOOGLE_SITE_VERIFICATION ? { google: process.env.ORELIEN_GOOGLE_SITE_VERIFICATION } : undefined,
  openGraph: {
    title: "Orelien Diamonds",
    description: "Fine jewellery, diamond education and bespoke design.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={`${cormorant.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
