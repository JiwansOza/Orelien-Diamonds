import { saveStorefrontContent } from "@/app/admin/content-actions";
import { AdminForm } from "@/components/admin/form";
import { requireAdmin } from "@/lib/admin-auth";
import { getStorefrontContent } from "@/lib/catalogue-server";

export default async function ContentAdmin({ searchParams }: PageProps<"/admin/content">) {
  await requireAdmin();
  const [{ saved }, content] = await Promise.all([searchParams, getStorefrontContent()]);
  return <>
    <div className="admin-page-heading"><div><h1>Storefront content</h1><p>Edit homepage copy, search metadata and the collection notice. Empty fields use the default copy.</p></div></div>
    {saved === "1" && <p className="admin-saved" role="status">Storefront content saved.</p>}
    <AdminForm action={saveStorefrontContent} submit="Save content" className="admin-card admin-edit-form category-form">
      <input type="hidden" name="revision" value={content?.updatedAt.toISOString() ?? ""} />
      <div className="admin-fields">
        <label className="admin-wide">Homepage introduction<textarea name="homepageIntro" maxLength={240} defaultValue={content?.homepageIntro ?? ""} /></label>
        <label>Homepage search title<input name="homepageTitle" maxLength={70} defaultValue={content?.homepageTitle ?? ""} /></label>
        <label>Homepage search description<textarea name="homepageDescription" maxLength={170} defaultValue={content?.homepageDescription ?? ""} /></label>
        <label className="admin-wide">Collection notice<input name="collectionNote" maxLength={180} defaultValue={content?.collectionNote ?? ""} /></label>
      </div>
    </AdminForm>
  </>;
}
