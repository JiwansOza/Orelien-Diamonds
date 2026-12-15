import type { Metadata } from "next";
import localFont from "next/font/local";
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

export const metadata: Metadata = {
  title: "Orelien Diamonds | Lab-grown diamond jewellery",
  description: "Explore Orelien Diamonds’ fine jewellery concepts, lab-grown diamond education and bespoke design.",
  robots: { index: false, follow: false },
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
