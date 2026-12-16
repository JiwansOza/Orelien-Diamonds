"use server";

import { randomBytes } from "node:crypto";
import { getDb, hasDatabase } from "@/lib/db";
import { EnquiryInputError, parseEnquiry } from "@/lib/enquiry-input";
import { isEnquiryKind, type EnquiryKind, type EnquiryFormState } from "@/lib/enquiries";

export async function submitEnquiry(kind: EnquiryKind, _state: EnquiryFormState, form: FormData): Promise<EnquiryFormState> {
  if (!hasDatabase()) return { error: "Online enquiries are unavailable during the storefront preview." };
  if (form.get("companyWebsiteCheck")) return { error: "Reload the form before submitting your enquiry." };
  if (!isEnquiryKind(kind)) return { error: "Choose a valid enquiry type." };

  try {
    const input = parseEnquiry(kind, form);
    const enquiry = await getDb().$transaction(async (tx) => {
      const email = input.email.toLowerCase();
      // Serialise rate checks so parallel submissions cannot pass the limit.
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtextextended(${"orelien-enquiry:" + email}, 0))`;
      const select = { kind: true, reference: true, email: true } as const;
      const replay = await tx.enquiry.findUnique({ where: { id: input.id }, select });
      if (replay) return replay;

      const count = await tx.enquiry.count({
        where: { email: { equals: email, mode: "insensitive" }, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
      });
      if (count >= 6) throw new EnquiryInputError("Too many enquiries for this email address. Try again later.");

      await tx.enquiry.createMany({
        data: [{ ...input, reference: `ORL-${randomBytes(8).toString("hex").toUpperCase()}` }],
        skipDuplicates: true,
      });
      return tx.enquiry.findUniqueOrThrow({ where: { id: input.id }, select });
    });
    if (enquiry.kind !== kind || enquiry.email.toLowerCase() !== input.email.toLowerCase()) return { error: "Reload the form before submitting your enquiry." };
    return { reference: enquiry.reference };
  } catch (error) {
    if (error instanceof EnquiryInputError) return { error: error.message };
    console.error("Enquiry submission failed.", error instanceof Error ? error.name : typeof error);
    return { error: "Your enquiry could not be confirmed. Please try submitting it again." };
  }
}
