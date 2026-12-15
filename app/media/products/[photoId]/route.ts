import { serveProductPhoto } from "@/lib/product-photos";

export async function GET(_request: Request, { params }: RouteContext<"/media/products/[photoId]">) {
  return serveProductPhoto((await params).photoId);
}
