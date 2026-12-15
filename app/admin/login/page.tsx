import { redirect } from "next/navigation";
import { AdminForm } from "@/components/admin/form";
import { getAdminSession } from "@/lib/admin-auth";
import { hasDatabase } from "@/lib/db";
import { loginAdmin } from "../auth-actions";

export default async function AdminLogin() {
  if (await getAdminSession()) redirect("/admin");
  return (
    <main className="admin-auth">
      <h1>Admin sign-in</h1>
      {hasDatabase() ? <AdminForm action={loginAdmin} submit="Sign in" className="admin-auth-form">
        <label>Admin password<input name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
      </AdminForm> : <p>Admin access is unavailable during the storefront preview.</p>}
    </main>
  );
}
