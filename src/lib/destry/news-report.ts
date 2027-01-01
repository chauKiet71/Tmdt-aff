import "server-only";
import type { Article } from "@/types/destry";
import { isLive, readNews } from "./news-store";
import { analyze, type SeoResult } from "./seo";
import { shopPaths } from "./seo-context";

export interface ReportedArticle {
  article: Article;
  status: "live" | "later" | "draft";
  seo: SeoResult;
}

/** Every article with its SEO checks, for the admin's lists. */
export async function reportNews(): Promise<ReportedArticle[]> {
  const [{ articles }, paths] = await Promise.all([readNews(), shopPaths()]);
  const context = { articles, paths: new Set(paths) };
  return articles.map((article) => ({ article, status: !article.published ? "draft" : isLive(article) ? "live" : "later", seo: analyze(article, context) }));
}
