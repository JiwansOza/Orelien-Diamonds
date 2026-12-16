import { randomUUID } from "node:crypto";
import { enquiryKinds, type EnquiryKind } from "@/lib/enquiries";
import { getStorefrontSnapshot } from "@/lib/catalogue-server";
import { EnquiryForm } from "./enquiry-form";

export async function EnquirySection({ kind }: { kind: EnquiryKind }) {
  const { database } = await getStorefrontSnapshot();
  return (
    <section className="enquiry-section" id="enquiry" aria-labelledby="enquiry-title">
      <h2 id="enquiry-title">{enquiryKinds[kind]} enquiry</h2>
      {database === "connected" ? <EnquiryForm kind={kind} submissionId={randomUUID()} />
        : <p>Online enquiries are unavailable during the storefront preview.</p>}
    </section>
  );
}
