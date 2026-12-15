import { redirect } from "next/navigation";
import { AdminForm } from "@/components/admin/form";
import { getAdminSession } from "@/lib/admin-auth";
import { loginAdmin } from "../auth-actions";

export default async function AdminLogin() {
  if (await getAdminSession()) redirect("/admin");
  return (
    <main className="admin-auth">
      <h1>Admin sign-in</h1>
      <AdminForm action={loginAdmin} submit="Sign in" className="admin-auth-form">
        <label>Admin password<input name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
      </AdminForm>
    </main>
  );
}
