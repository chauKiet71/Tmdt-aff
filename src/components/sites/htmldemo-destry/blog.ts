import { openingOf, textOf } from "@/lib/destry/article-body";
import type { Article, ArticleSummary, NavLink, NewsPhoto, Topic } from "@/types/destry";
import { slugify } from "./catalog";
import { asset, page } from "./data";

export const articleHref = ({ slug }: Pick<Article, "slug">) => `${page("blog")}/${slug}`;
export const topicHref = (id: string) => `${page("blog")}/chu-de/${id}`;
export const newsMenu = (topics: Topic[]): NavLink[] => [{ label: "Tất cả bài viết", href: page("blog") }, ...topics.map(({ id, label }) => ({ label, href: topicHref(id) }))];

/** Vietnam has one time zone and no summer time, so the server's own zone does not matter. */
const inVietnam = (time: string) => new Date(Date.parse(time) + 7 * 60 * 60 * 1000).toISOString();
/** 30/12/2026 */
export const articleDate = (time: string) => inVietnam(time).slice(0, 10).split("-").reverse().join("/");
/** 2026-12-30T08:00, as date fields want it; and back. */
export const toLocalTime = (time: string) => inVietnam(time).slice(0, 16);
export const fromLocalTime = (local: string) => new Date(`${local}:00+07:00`).toISOString();

/** Widths of an uploaded photo. */
export const NEWS_PHOTO_SIZES = { wide: 1200, narrow: 640 } as const;
export type NewsPhotoSize = keyof typeof NEWS_PHOTO_SIZES;
/** Names of uploads end with "-u" and twelve signs; the others came with the shop and are in public/. */
export const isNewsUpload = (name: string) => /^[a-z0-9-]{1,80}-u[0-9a-f]{12}$/.test(name);
export const newsPhotoSrc = ({ name }: Pick<NewsPhoto, "name">, size: NewsPhotoSize = "wide") => (isNewsUpload(name) ? `/news-photos/${size}/${name}.webp` : asset(`blog/${name}`));
/** Lets phones load the narrow one. */
export const newsPhotoSet = (photo: NewsPhoto) =>
  isNewsUpload(photo.name) && photo.width > NEWS_PHOTO_SIZES.narrow ? `${newsPhotoSrc(photo, "narrow")} ${NEWS_PHOTO_SIZES.narrow}w, ${newsPhotoSrc(photo)} ${photo.width}w` : undefined;

export const excerptOf = ({ excerpt, body }: Pick<Article, "excerpt" | "body">) => excerpt || openingOf(body);

/** What the list needs, so the browser does not have to load every full text. */
export function summarize(article: Article, topics: Topic[]): ArticleSummary {
  const topicLabel = topics.find(({ id }) => id === article.topic)?.label ?? "Tin tức";
  const headings = article.body.content?.filter(({ type }) => type === "heading").map(textOf) ?? [];
  return {
    href: articleHref(article),
    title: article.title,
    excerpt: excerptOf(article),
    topic: article.topic,
    topicLabel,
    date: articleDate(article.publishedAt),
    cover: article.cover,
    keywords: slugify([article.title, article.excerpt, topicLabel, article.keyword, ...headings].join(" ")),
  };
}
