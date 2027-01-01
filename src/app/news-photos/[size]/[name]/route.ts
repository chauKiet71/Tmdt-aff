import { readNewsPhoto } from "@/lib/destry/news-photos";

interface Context {
  params: Promise<{ size: string; name: string }>;
}

/** Uploaded photos live outside public/, because Next.js only serves the files that were there at the build. */
export async function GET(_request: Request, { params }: Context) {
  const { size, name } = await params;
  const photo = name.endsWith(".webp") ? await readNewsPhoto(size, name.slice(0, -5)) : null;
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
