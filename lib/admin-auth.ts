import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, hasDatabase } from "./db";
import { adminId, newToken, tokenHash, tokenPattern } from "./admin-secrets";

const cookieName = "orelien-admin-session";
const cookiePath = "/admin";
const sessionMilliseconds = 8 * 60 * 60 * 1000;
const loginWindowMilliseconds = 15 * 60 * 1000;
const loginLimit = 8;

export const getAdminSession = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!hasDatabase() || !token || !tokenPattern.test(token)) return null;
  try {
    return await getDb().adminSession.findFirst({
      where: { tokenHash: tokenHash(token), adminId, expiresAt: { gt: new Date() } },
      select: { adminId: true },
    });
  } catch {
    return null;
  }
});

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function claimLoginAttempt() {
  const now = new Date();
  const cutoff = new Date(now.getTime() - loginWindowMilliseconds);
  return getDb().$transaction(async (tx) => {
    await tx.adminAccount.updateMany({
      where: { id: adminId, loginWindowStart: { lte: cutoff } },
      data: { loginAttempts: 0, loginWindowStart: now },
    });
    const { count } = await tx.adminAccount.updateMany({
      where: { id: adminId, loginAttempts: { lt: loginLimit } },
      data: { loginAttempts: { increment: 1 } },
    });
    return count ? tx.adminAccount.findUnique({ where: { id: adminId }, select: { passwordHash: true } }) : null;
  });
}

async function cookieOptions() {
  const origin = (await headers()).get("origin") ?? "";
  const localHttp = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return { path: cookiePath, httpOnly: true, sameSite: "lax" as const, secure: !localHttp };
}

export async function startAdminSession() {
  const token = newToken();
  const expiresAt = new Date(Date.now() + sessionMilliseconds);
  const jar = await cookies();
  const old = jar.get(cookieName)?.value;
  await getDb().$transaction(async (tx) => {
    await tx.adminSession.deleteMany({
      where: { adminId, OR: [{ expiresAt: { lte: new Date() } }, ...(old ? [{ tokenHash: tokenHash(old) }] : [])] },
    });
    await tx.adminAccount.update({ where: { id: adminId }, data: { loginAttempts: 0, loginWindowStart: new Date() } });
    await tx.adminSession.create({ data: { tokenHash: tokenHash(token), adminId, expiresAt } });
  });
  jar.set(cookieName, token, { ...(await cookieOptions()), expires: expiresAt });
}

export async function endAdminSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token && tokenPattern.test(token)) await getDb().adminSession.deleteMany({ where: { tokenHash: tokenHash(token) } });
  jar.set(cookieName, "", { ...(await cookieOptions()), expires: new Date(0) });
}
