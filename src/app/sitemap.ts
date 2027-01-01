import type { MetadataRoute } from "next";
import { articleHref, newsPhotoSrc, topicHref } from "@/components/sites/htmldemo-destry/blog";
import { photoSrc, productHref } from "@/components/sites/htmldemo-destry/catalog";
import { photosIn } from "@/lib/destry/article-body";
import { getCatalog } from "@/lib/destry/catalog-store";
import { getNews } from "@/lib/destry/news-store";
import { baseUrl } from "@/lib/destry/page-meta";
import { readSite } from "@/lib/destry/site-store";

export const revalidate = 60;

/** Every page search engines should know. Google ignores priorities and frequencies, so there are none. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = baseUrl(await readSite());
  const [{ articles, topics }, { products }] = await Promise.all([getNews(), getCatalog()]);
  const changed = (list: typeof articles) => (list.length > 0 ? new Date(Math.max(...list.flatMap(({ updatedAt, publishedAt }) => [Date.parse(updatedAt), Date.parse(publishedAt)]))) : undefined);
  const indexed = articles.filter(({ noindex }) => !noindex);
  return [
    { url: base },
    { url: `${base}/shop-grid` },
    { url: `${base}/contact` },
    { url: `${base}/blog`, lastModified: changed(indexed) },
    ...topics.map(({ id }) => ({ url: `${base}${topicHref(id)}`, lastModified: changed(indexed.filter(({ topic }) => topic === id)) })),
    ...indexed.map((article) => ({
      url: `${base}${articleHref(article)}`,
      lastModified: changed([article]),
      images: [...(article.cover ? [article.cover] : []), ...photosIn(article.body)].map((photo) => `${base}${newsPhotoSrc(photo)}`),
    })),
    ...products.map((product) => ({ url: `${base}${productHref(product)}`, images: [`${base}${photoSrc(product.photos[0], "large-size")}`] })),
  ];
}
