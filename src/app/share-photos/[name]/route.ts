import { getCatalog } from "@/lib/destry/catalog-store";
import { drawSharePhoto } from "@/lib/destry/share-photo";

interface Context {
  params: Promise<{ name: string }>;
}

/** Drawn when first asked for and kept until something is saved in the admin. */
export const dynamic = "force-static";
export const generateStaticParams = () => [];

/** The photo for a product's shared link, at /share-photos/<slug>.jpg; see sharePhotoSrc(). */
export async function GET(_request: Request, { params }: Context) {
  const { name } = await params;
  const product = name.endsWith(".jpg") ? (await getCatalog()).findProduct(name.slice(0, -4)) : undefined;
  const photo = product ? await drawSharePhoto(product) : null;
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo), { headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff" } });
}
