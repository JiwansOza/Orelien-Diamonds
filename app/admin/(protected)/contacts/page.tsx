import Link from "next/link";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";

const pageSize = 25;
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

type Contact = { email: string; name: string; company: string | null; count: number; lastAt: Date; lastId: string };

export default async function ContactDirectory({ searchParams }: PageProps<"/admin/contacts">) {
  await requireAdmin();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 1000) : 1;
  const search = query ? Prisma.sql`WHERE strpos(lower("email"), lower(${query})) > 0
    OR strpos(lower("name"), lower(${query})) > 0 OR strpos(lower(coalesce("company", '')), lower(${query})) > 0` : Prisma.empty;
  const contacts = await getDb().$queryRaw<Contact[]>`
    WITH records AS (
      SELECT lower("email") AS email, "name", "company", "createdAt", "id",
        count(*) OVER (PARTITION BY lower("email"))::int AS count,
        row_number() OVER (PARTITION BY lower("email") ORDER BY "createdAt" DESC, "id" DESC) AS rank
      FROM "Enquiry" ${search}
    )
    SELECT email, "name", "company", count, "createdAt" AS "lastAt", "id" AS "lastId"
    FROM records WHERE rank = 1 ORDER BY "lastAt" DESC, email ASC
    LIMIT ${pageSize + 1} OFFSET ${(page - 1) * pageSize}`;
  function href(next: number) {
    return `/admin/contacts?${new URLSearchParams({ page: String(next), ...(query ? { q: query } : {}) })}`;
  }
  return <>
    <div className="admin-page-heading"><div><h1>Enquiry contacts</h1><p>Review contacts by email and open their most recent matching enquiry.</p></div></div>
    <form className="admin-enquiry-filters" action="/admin/contacts">
      <label>Search contacts<input type="search" name="q" defaultValue={query} maxLength={120} /></label>
      <button type="submit" className="outline-button">Search contacts</button>
    </form>
    {contacts.length ? <div className="admin-table-wrap"><table className="admin-table">
      <caption className="sr-only">Enquiry contacts grouped by email</caption>
      <thead><tr><th scope="col">Contact</th><th scope="col">Email</th><th scope="col">Enquiries</th><th scope="col">Latest matching enquiry</th></tr></thead>
      <tbody>{contacts.slice(0, pageSize).map(contact => <tr key={contact.email}>
        <th scope="row">{contact.name}{contact.company && <small>{contact.company}</small>}</th>
        <td>{contact.email}</td><td>{contact.count}</td>
        <td><Link href={`/admin/enquiries/${contact.lastId}`}><time dateTime={contact.lastAt.toISOString()}>{date.format(contact.lastAt)}</time></Link></td>
      </tr>)}</tbody>
    </table></div> : <p className="admin-empty">No matching enquiry contacts.</p>}
    <nav className="admin-enquiry-pagination" aria-label="Contact pages">
      {page > 1 && <Link className="text-link" href={href(page - 1)}>Previous</Link>}
      {contacts.length > pageSize && <Link className="text-link" href={href(page + 1)}>Next</Link>}
    </nav>
  </>;
}
