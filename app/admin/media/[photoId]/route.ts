import { getAdminSession } from "@/lib/admin-auth";
import { serveProductPhoto } from "@/lib/product-photos";

export async function GET(_request: Request, { params }: RouteContext<"/admin/media/[photoId]">) {
  if (!await getAdminSession()) return new Response(null, { status: 404 });
  return serveProductPhoto((await params).photoId, true);
}
