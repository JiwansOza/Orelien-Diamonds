"use server";

import { randomBytes } from "node:crypto";
import { getDb, hasDatabase } from "@/lib/db";
import { EnquiryInputError, parseEnquiry } from "@/lib/enquiry-input";
import { isEnquiryKind, type EnquiryKind, type EnquiryFormState } from "@/lib/enquiries";

export async function submitEnquiry(kind: EnquiryKind, _state: EnquiryFormState, form: FormData): Promise<EnquiryFormState> {
  if (!hasDatabase()) return { error: "Online enquiries are unavailable during the storefront preview." };
  if (!isEnquiryKind(kind)) return { error: "Choose a valid enquiry type." };

  try {
    const input = parseEnquiry(kind, form);
    const enquiry = await getDb().$transaction(async (tx) => {
      await tx.enquiry.createMany({
        data: [{ ...input, reference: `ORL-${randomBytes(8).toString("hex").toUpperCase()}` }],
        skipDuplicates: true,
      });
      return tx.enquiry.findUniqueOrThrow({ where: { id: input.id }, select: { kind: true, reference: true } });
    });
    if (enquiry.kind !== kind) return { error: "Reload the form before submitting your enquiry." };
    return { reference: enquiry.reference };
  } catch (error) {
    if (error instanceof EnquiryInputError) return { error: error.message };
    console.error("Enquiry submission failed.", error instanceof Error ? error.name : typeof error);
    return { error: "Your enquiry could not be confirmed. Please try submitting it again." };
  }
}
