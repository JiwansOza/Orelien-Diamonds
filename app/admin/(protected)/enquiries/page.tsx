import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import { enquiryKinds, enquiryStatuses, isEnquiryKind, isEnquiryStatus } from "@/lib/enquiries";

const pageSize = 40;
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  await requireAdmin();
  const filters = await searchParams;
  const kind = isEnquiryKind(filters.kind) ? filters.kind : undefined;
  const status = isEnquiryStatus(filters.status) ? filters.status : undefined;
  const pageValue = typeof filters.page === "string" ? Number(filters.page) : 1;
  const requestedPage = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const db = getDb();
  const where = { kind, status };
  const total = await db.enquiry.count({ where });
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(requestedPage, lastPage);
  const enquiries = await db.enquiry.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (currentPage - 1) * pageSize,
    take: pageSize,
    select: { id: true, reference: true, kind: true, status: true, name: true, company: true, createdAt: true },
  });

  function pageHref(page: number) {
    const query = new URLSearchParams({ page: String(page) });
    if (kind) query.set("kind", kind);
    if (status) query.set("status", status);
    return `/admin/enquiries?${query}`;
  }

  return (
    <>
      <div className="admin-page-heading">
        <div><h1>Enquiries</h1><p>{total} {total === 1 ? "enquiry" : "enquiries"}</p></div>
      </div>
      <form action="/admin/enquiries" className="admin-enquiry-filters" aria-label="Filter enquiries">
        <label>Enquiry type<select name="kind" defaultValue={kind ?? ""}>
          <option value="">All types</option>
          {Object.entries(enquiryKinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label>Status<select name="status" defaultValue={status ?? ""}>
          <option value="">All statuses</option>
          {Object.entries(enquiryStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <button className="outline-button" type="submit">Apply filters</button>
        {(kind || status) && <Link className="text-link" href="/admin/enquiries">Clear filters</Link>}
      </form>
      {enquiries.length ? (
        <div className="admin-table-wrap">
          <table className="admin-table admin-enquiry-table">
            <caption className="sr-only">Customer enquiries</caption>
            <thead><tr><th scope="col">Reference</th><th scope="col">Customer</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col">Received</th></tr></thead>
            <tbody>{enquiries.map((enquiry) => (
              <tr key={enquiry.id}>
                <th scope="row"><Link href={`/admin/enquiries/${enquiry.id}`}>{enquiry.reference}</Link></th>
                <td>{enquiry.name}{enquiry.company && <small>{enquiry.company}</small>}</td>
                <td>{enquiryKinds[enquiry.kind]}</td>
                <td>{enquiryStatuses[enquiry.status]}</td>
                <td><time dateTime={enquiry.createdAt.toISOString()}>{date.format(enquiry.createdAt)}</time></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <p className="admin-empty">{kind || status ? "No enquiries match these filters." : "No enquiries received yet."}</p>}
      {lastPage > 1 && (
        <nav className="admin-enquiry-pagination" aria-label="Enquiry pages">
          {currentPage > 1 && <Link className="text-link" href={pageHref(currentPage - 1)}>Previous</Link>}
          <p>Page {currentPage} of {lastPage}</p>
          {currentPage < lastPage && <Link className="text-link" href={pageHref(currentPage + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
