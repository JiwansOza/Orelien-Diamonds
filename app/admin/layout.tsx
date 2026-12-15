import type { Metadata } from "next";
import Link from "next/link";
import "./admin.css";

export const metadata: Metadata = { title: "Catalogue Admin | Orelien Diamonds", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-width">
          <Link className="admin-brand" href="/admin">Orelien Diamonds <span>Admin</span></Link>
          <Link className="text-link" href="/">View storefront</Link>
        </div>
      </header>
      {children}
    </div>
  );
}
