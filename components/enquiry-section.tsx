import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { enquiryKinds, type EnquiryKind } from "@/lib/enquiries";
import { EnquiryForm } from "./enquiry-form";

export async function EnquirySection({ kind }: { kind: EnquiryKind }) {
  await connection();
  return (
    <section className="enquiry-section" id="enquiry" aria-labelledby="enquiry-title">
      <h2 id="enquiry-title">{enquiryKinds[kind]} enquiry</h2>
      <EnquiryForm kind={kind} submissionId={randomUUID()} />
    </section>
  );
}
