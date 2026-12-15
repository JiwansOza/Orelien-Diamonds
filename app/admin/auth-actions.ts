"use server";

import { redirect } from "next/navigation";
import { claimLoginAttempt, endAdminSession, requireAdmin, startAdminSession } from "@/lib/admin-auth";
import { adminId, hashPassword, tokenHash, tokenPattern, verifyPassword } from "@/lib/admin-secrets";
import { getDb, hasDatabase } from "@/lib/db";
import type { AdminFormState } from "@/components/admin/form";

export async function loginAdmin(_state: AdminFormState, form: FormData): Promise<AdminFormState> {
  if (!hasDatabase()) return { error: "Admin access is unavailable during the storefront preview." };
  const password = form.get("password");
  const error = { error: "Sign-in failed. After repeated attempts, wait 15 minutes." };
  if (typeof password !== "string" || !password || password.length > 128) return error;
  const account = await claimLoginAttempt();
  if (!account || !(await verifyPassword(password, account.passwordHash))) return error;

  await startAdminSession();
  redirect("/admin");
}

export async function setupAdmin(_state: AdminFormState, form: FormData): Promise<AdminFormState> {
  if (!hasDatabase()) return { error: "Admin access is unavailable during the storefront preview." };
  const token = form.get("token");
  const password = form.get("password");
  const confirmation = form.get("confirmation");
  const invalidLink = { error: "Open a valid, unused admin setup link." };
  if (typeof token !== "string" || !tokenPattern.test(token)) return invalidLink;
  if (typeof password !== "string" || password.length < 14 || password.length > 128) {
    return { error: "Choose a password between 14 and 128 characters." };
  }
  if (password !== confirmation) return { error: "The two passwords must match." };

  const db = getDb();
  const where = { id: adminId, tokenHash: tokenHash(token), expiresAt: { gt: new Date() } };
  const setup = await db.adminSetup.findFirst({ where, select: { id: true } });
  if (!setup) return invalidLink;

  const passwordHash = await hashPassword(password);
  const created = await db.$transaction(async (tx) => {
    if (await tx.adminAccount.findUnique({ where: { id: adminId }, select: { id: true } })) return false;
    const claimed = await tx.adminSetup.deleteMany({ where: { ...where, expiresAt: { gt: new Date() } } });
    if (!claimed.count) return false;
    await tx.adminAccount.create({ data: { id: adminId, passwordHash } });
    return true;
  });
  if (!created) return invalidLink;

  await startAdminSession();
  redirect("/admin");
}

export async function logoutAdmin() {
  await requireAdmin();
  await endAdminSession();
  redirect("/admin/login");
}
