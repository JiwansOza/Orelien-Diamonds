import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Phase 1 Screenshots | Orelien Diamonds" };

const captures = [
  { label: "Desktop", path: "/review/desktop.png", width: 1440, height: 5317 },
  { label: "Mobile", path: "/review/mobile.png", width: 390, height: 5636 },
];

export default function Review() {
  return (
    <main className="page-wrap section review">
      <Link href="/" className="text-link">Back to homepage</Link>
      <h1>Phase 1 screenshots</h1>
      <div className="review-grid">
        {captures.map(({ label, path, width, height }) => (
          <figure key={label}>
            <figcaption><a className="outline-button" href={path}>{label} · {width}px</a></figcaption>
            <Image src={path} width={width} height={height} alt={`Full Orelien Diamonds homepage at ${width} pixels wide`} unoptimized />
          </figure>
        ))}
      </div>
    </main>
  );
}
