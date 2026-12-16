import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { logoutAdmin } from "../auth-actions";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <main className="admin-width admin-workspace">
      <nav className="admin-navigation" aria-label="Admin navigation">
        <div className="admin-nav-links"><Link href="/admin">Catalogue</Link><Link href="/admin/categories">Categories</Link><Link href="/admin/content">Content</Link><Link href="/admin/contacts">Contacts</Link><Link href="/admin/enquiries">Enquiries</Link><Link href="/admin/activity">Activity</Link></div>
        <form action={logoutAdmin}><button type="submit" className="text-link">Sign out</button></form>
      </nav>
      {children}
    </main>
  );
}
