import "server-only";
import { cache } from "react";
import type { Article, NewsData } from "@/types/destry";
import { photosIn } from "./article-body";
import { jsonStore } from "./json-store";
import { removeUnusedNewsPhotos } from "./news-photos";
import { readSite } from "./site-store";

interface StoredNews extends NewsData {
  nextId: number;
}

const store = jsonStore<StoredNews>("news.json", {
  empty: () => ({ nextId: 1, topics: [{ id: "tin-tuc", label: "Tin tức" }], articles: [] }),
  onSaved: async ({ articles }) => {
    const site = await readSite();
    const photos = articles.flatMap(({ cover, body }) => [...(cover ? [cover] : []), ...photosIn(body)]);
    await removeUnusedNewsPhotos(new Set([...photos, ...(site.image ? [site.image] : [])].map(({ name }) => name)));
  },
});

/** Everything, drafts included, for the admin. */
export const readNews = store.read;
export const updateNews = store.update;

export const isLive = ({ published, publishedAt }: Pick<Article, "published" | "publishedAt">) => published && Date.parse(publishedAt) <= Date.now();

/** What visitors may see, newest first. An article with a later date appears by itself once its time has come. */
export const getNews = cache(async () => {
  const { topics, articles } = await readNews();
  const live = articles.filter(isLive).toSorted((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return {
    articles: live,
    /** Only those with articles, so the menu never leads to an empty page. */
    topics: topics.map((topic) => ({ ...topic, count: live.filter((article) => article.topic === topic.id).length })).filter(({ count }) => count > 0),
    topicOf: (article: Article) => topics.find(({ id }) => id === article.topic),
    find: (slug: string) => live.find((article) => article.slug === slug),
    /** The article that used to have this address. */
    findMoved: (slug: string) => live.find(({ oldSlugs }) => oldSlugs?.includes(slug)),
  };
});
