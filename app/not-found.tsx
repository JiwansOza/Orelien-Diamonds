import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-wrap guide-page article-layout">
      <p className="eyebrow numeric">404</p>
      <h1>Page not found</h1>
      <p>The page may have moved or the product may no longer be in the catalogue.</p>
      <div className="guide-links">
        <Link href="/collections" className="outline-button">Explore the collections</Link>
        <Link href="/" className="text-link">Return to the homepage</Link>
      </div>
    </main>
  );
}
