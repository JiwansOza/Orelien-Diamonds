import { redirect } from "next/navigation";
import { AdminForm } from "@/components/admin/form";
import { SetupToken } from "@/components/admin/setup-token";
import { getAdminSession } from "@/lib/admin-auth";
import { setupAdmin } from "../auth-actions";

export default async function AdminSetupPage() {
  if (await getAdminSession()) redirect("/admin");
  return (
    <main className="admin-auth">
      <h1>Set up admin access</h1>
      <p>Choose the password you’ll use for the catalogue dashboard. Use at least 14 characters.</p>
      <AdminForm action={setupAdmin} submit="Create admin password" className="admin-auth-form">
        <SetupToken />
        <label>New admin password<input name="password" type="password" autoComplete="new-password" required minLength={14} maxLength={128} /></label>
        <label>Confirm password<input name="confirmation" type="password" autoComplete="new-password" required minLength={14} maxLength={128} /></label>
      </AdminForm>
    </main>
  );
}
