import "server-only";
import { readShop } from "./catalog-store";
import { readNews } from "./news-store";
import { shopPaths } from "./seo-context";
import { readSite, siteUrl } from "./site-store";

/** What the article editor needs besides the article. */
export async function editorData() {
  const [{ topics, articles }, { products }, paths, site] = await Promise.all([readNews(), readShop(), shopPaths(), readSite()]);
  return {
    topics,
    products,
    paths,
    articles: articles.map(({ id, title, slug, keyword, published }) => ({ id, title, slug, keyword, published })),
    site: { name: site.name, domain: (siteUrl(site) ?? "tenmien.vn").replace(/^https?:\/\//, "") },
  };
}
