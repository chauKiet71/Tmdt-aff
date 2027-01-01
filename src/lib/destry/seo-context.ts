import "server-only";
import { articleHref, topicHref } from "@/components/sites/htmldemo-destry/blog";
import { productHref } from "@/components/sites/htmldemo-destry/catalog";
import { readShop } from "./catalog-store";
import { isLive, readNews } from "./news-store";

/** Every address of the shop that opens a page. */
export async function shopPaths() {
  const [{ articles, topics }, { products }] = await Promise.all([readNews(), readShop()]);
  const live = articles.filter(isLive);
  return ["/", "/blog", "/shop-grid", "/contact", "/wishlist", ...topics.filter(({ id }) => live.some(({ topic }) => topic === id)).map(({ id }) => topicHref(id)), ...live.map(articleHref), ...products.map(productHref)];
}
