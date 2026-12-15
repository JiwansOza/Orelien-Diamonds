import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin/form";
import { saveEnquiryStatus } from "@/app/admin/enquiry-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import { enquiryKinds, enquiryStatuses, uuidPattern } from "@/lib/enquiries";

const time = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export default async function EnquiryDetail({ params, searchParams }: PageProps<"/admin/enquiries/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!uuidPattern.test(id)) notFound();
  const [enquiry, { saved }] = await Promise.all([
    getDb().enquiry.findUnique({ where: { id } }),
    searchParams,
  ]);
  if (!enquiry) notFound();

  const fields = [
    { label: "Name", value: enquiry.name },
    { label: "Email address", value: enquiry.email },
    { label: "Company", value: enquiry.company },
    { label: "Country", value: enquiry.country },
    { label: "Product category", value: enquiry.category },
    { label: "Estimated quantity", value: enquiry.quantity },
    { label: "Preferred metal", value: enquiry.metal },
    { label: "Diamond preferences", value: enquiry.diamond },
    { label: "Approximate budget", value: enquiry.budget },
    { label: "Timeline", value: enquiry.timeline },
    { label: "Consultation", value: enquiry.kind === "BESPOKE" ? (enquiry.consultation ? "Requested" : "—") : null },
    { label: "Reference link", value: enquiry.referenceUrl },
  ];

  return (
    <div className="admin-enquiry-detail">
      <Link className="text-link" href="/admin/enquiries">Back to enquiries</Link>
      <div className="admin-page-heading">
        <div><h1>{enquiryKinds[enquiry.kind]} enquiry</h1>
          <p>{enquiry.reference} · <time dateTime={enquiry.createdAt.toISOString()}>{time.format(enquiry.createdAt)} UTC</time></p>
        </div>
      </div>
      {saved === "status" && <p className="admin-saved" role="status">Enquiry status saved.</p>}
      <div className="admin-enquiry-detail-grid">
        <section className="admin-card" aria-labelledby="enquiry-details-title">
          <h2 id="enquiry-details-title">Enquiry details</h2>
          <dl className="admin-enquiry-data">
            {fields.filter(({ value }) => value !== null && value !== "").map(({ label, value }) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <h3>Customer brief</h3>
          <p className="admin-enquiry-notes">{enquiry.notes}</p>
        </section>
        <section className="admin-card" aria-labelledby="enquiry-status-title">
          <h2 id="enquiry-status-title">Status</h2>
          <AdminForm action={saveEnquiryStatus.bind(null, enquiry.id)} submit="Save status" className="admin-edit-form admin-enquiry-status">
            <input type="hidden" name="revision" value={enquiry.updatedAt.toISOString()} />
            <label>Enquiry status<select name="status" defaultValue={enquiry.status} required>
              {Object.entries(enquiryStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select></label>
          </AdminForm>
        </section>
      </div>
    </div>
  );
}
