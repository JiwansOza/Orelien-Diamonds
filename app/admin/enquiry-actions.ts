"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import { isEnquiryStatus, uuidPattern } from "@/lib/enquiries";
import type { AdminFormState } from "@/components/admin/form";

export async function saveEnquiryStatus(id: string, _state: AdminFormState, form: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const status = form.get("status");
  const revision = form.get("revision");
  if (!uuidPattern.test(id) || typeof revision !== "string" || !isEnquiryStatus(status)) {
    return { error: "Choose a valid enquiry status." };
  }
  const updatedAt = new Date(revision);
  if (!Number.isFinite(updatedAt.getTime()) || updatedAt.toISOString() !== revision) {
    return { error: "Reload the enquiry before updating its status." };
  }

  try {
    const { count } = await getDb().enquiry.updateMany({ where: { id, updatedAt }, data: { status } });
    if (!count) return { error: "This enquiry changed while you were editing it. Reload the page and try again." };
  } catch (error) {
    console.error("Enquiry status update failed.", error instanceof Error ? error.name : typeof error);
    return { error: "The status could not be saved. Try again." };
  }

  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${id}`);
  redirect(`/admin/enquiries/${id}?saved=status`);
}
