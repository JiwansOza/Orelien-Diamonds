import Link from "next/link";

export function Breadcrumbs({ parents, current }: { parents?: { href: string; label: string }[]; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        <li><Link href="/">Home</Link></li>
        {parents?.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
