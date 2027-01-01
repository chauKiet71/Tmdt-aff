import type { MetadataRoute } from "next";
import { baseUrl } from "@/lib/destry/page-meta";
import { readSite } from "@/lib/destry/site-store";

export const revalidate = 60;

export default async function robots(): Promise<MetadataRoute.Robots> {
  return { rules: { userAgent: "*", allow: "/", disallow: "/admin" }, sitemap: `${baseUrl(await readSite())}/sitemap.xml` };
}
