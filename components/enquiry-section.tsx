import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { enquiryKinds, type EnquiryKind } from "@/lib/enquiries";
import { hasDatabase } from "@/lib/db";
import { EnquiryForm } from "./enquiry-form";

export async function EnquirySection({ kind }: { kind: EnquiryKind }) {
  await connection();
  return (
    <section className="enquiry-section" id="enquiry" aria-labelledby="enquiry-title">
      <h2 id="enquiry-title">{enquiryKinds[kind]} enquiry</h2>
      {hasDatabase() ? <EnquiryForm kind={kind} submissionId={randomUUID()} />
        : <p>Online enquiries are unavailable during the storefront preview.</p>}
    </section>
  );
}
