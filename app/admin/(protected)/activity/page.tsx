import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { activityLabels, auditChanges } from "@/lib/admin-activity";
import { getDb } from "@/lib/db";
import type { AdminAuditEvent, AdminAuditKind } from "@/generated/prisma/client";

const pageSize = 40;
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

function entryPath(entry: AdminAuditEvent) {
  if (entry.kind === "CATEGORY_UPDATED") return "/admin/categories";
  if (entry.kind === "STOREFRONT_CONTENT_UPDATED") return "/admin/content";
  if (entry.kind === "ENQUIRY_STATUS_UPDATED") return `/admin/enquiries/${entry.entityId}`;
  if (entry.productId) return `/admin/products/${entry.productId}/variants/${entry.entityId}`;
  return `/admin/products/${entry.entityId}`;
}

function display(value: string | number | boolean | null) {
  if (value === null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  await requireAdmin();
  const filters = await searchParams;
  const kind = typeof filters.kind === "string" && Object.hasOwn(activityLabels, filters.kind)
    ? filters.kind as AdminAuditKind : undefined;
  const requested = typeof filters.page === "string" ? Number(filters.page) : 1;
  const db = getDb();
  const where = { kind };
  const count = await db.adminAuditEvent.count({ where });
  const lastPage = Math.max(1, Math.ceil(count / pageSize));
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, lastPage) : 1;
  const entries = await db.adminAuditEvent.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  function pageHref(number: number) {
    const query = new URLSearchParams({ page: String(number) });
    if (kind) query.set("kind", kind);
    return `/admin/activity?${query}`;
  }

  return (
    <>
      <div className="admin-page-heading">
        <div><h1>Activity history</h1><p>{count} {count === 1 ? "change" : "changes"}</p></div>
      </div>
      <form action="/admin/activity" className="admin-enquiry-filters" aria-label="Filter activity">
        <label>Activity type<select name="kind" defaultValue={kind ?? ""}>
          <option value="">All activity</option>
          {Object.entries(activityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <button className="outline-button" type="submit">Apply filter</button>
        {kind && <Link className="text-link" href="/admin/activity">Clear filter</Link>}
      </form>
      {entries.length ? (
        <ol className="admin-activity-list">
          {entries.map((entry) => {
            const changes = auditChanges(entry.changes);
            return (
              <li key={entry.id}>
                <div className="admin-activity-heading">
                  <div><h2>{activityLabels[entry.kind]}</h2><Link href={entryPath(entry)}>{entry.label}</Link></div>
                  <p>
                    <time dateTime={entry.createdAt.toISOString()}>{date.format(entry.createdAt)} UTC</time>
                    <span>{entry.administratorId === "owner" ? "Owner admin" : entry.administratorId}</span>
                  </p>
                </div>
                {changes.length > 0 && (
                  <details>
                    <summary>View {changes.length} {changes.length === 1 ? "change" : "changes"}</summary>
                    <dl className="admin-activity-changes">
                      {changes.map(({ field, before, after }) => (
                        <div key={field}>
                          <dt>{field}</dt>
                          <dd><span className="admin-activity-value-label">Before</span>{display(before)}</dd>
                          <dd><span className="admin-activity-value-label">After</span>{display(after)}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
              </li>
            );
          })}
        </ol>
      ) : <p className="admin-empty">{kind ? "No changes match this filter." : "Admin changes will appear here after they’re saved."}</p>}
      {lastPage > 1 && (
        <nav className="admin-enquiry-pagination" aria-label="Activity pages">
          {page > 1 && <Link className="text-link" href={pageHref(page - 1)}>Previous</Link>}
          <p>Page {page} of {lastPage}</p>
          {page < lastPage && <Link className="text-link" href={pageHref(page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
