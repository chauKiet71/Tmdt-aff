"use server";

import { isNewsUpload } from "@/components/sites/htmldemo-destry/blog";
import { slugify } from "@/components/sites/htmldemo-destry/catalog";
import { InputError, saverOf, uniqueSlug, type FieldErrors, type Result } from "@/lib/destry/admin-save";
import { cleanBody, cleanPhoto, photosIn, textOf, TODO_MARK } from "@/lib/destry/article-body";
import { ChangeError } from "@/lib/destry/json-store";
import { newsPhotoExists } from "@/lib/destry/news-photos";
import { updateNews } from "@/lib/destry/news-store";
import { updateSite } from "@/lib/destry/site-store";
import type { Article, NewsPhoto, SiteData } from "@/types/destry";

const save = saverOf(updateNews);
const saveSiteData = saverOf(updateSite);

const line = (value: unknown, max: number) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const list = <T>(value: unknown, read: (item: unknown) => T, max: number) => (Array.isArray(value) ? value.slice(0, max).map(read) : []);

/** What the editor sends. An empty date means: when it is published. */
export type ArticleInput = Omit<Article, "id" | "oldSlugs" | "updatedAt">;
export type SavedArticle = Pick<Article, "id" | "slug" | "publishedAt" | "updatedAt" | "published">;

/** Adds an article when id is null. A draft only needs a title; a public article has to be complete. */
export async function saveArticle(id: number | null, sent: ArticleInput): Promise<Result<SavedArticle>> {
  return save(async (data) => {
    const existing = data.articles.find((article) => article.id === id);
    if (id !== null && !existing) throw new ChangeError("Bài viết này đã bị xóa.");

    const body = cleanBody(sent.body);
    const cover = cleanPhoto(sent.cover);
    const title = line(sent.title, 200);
    const now = new Date().toISOString();
    const date = Date.parse(String(sent.publishedAt));
    const faq = list(sent.faq, (item) => {
      const { question, answer } = (item ?? {}) as Record<string, unknown>;
      return { question: line(question, 300), answer: String(answer ?? "").trim().slice(0, 3000) };
    }, 30).filter(({ question, answer }) => question || answer);

    const errors: FieldErrors = {};
    if (!title) errors.title = "Hãy đặt tiêu đề cho bài.";
    if ((sent.published || sent.topic) && !data.topics.some((topic) => topic.id === sent.topic)) errors.topic = "Hãy chọn chủ đề.";
    if (sent.published) {
      if (!cover) errors.cover = "Bài đăng lên cần có ảnh bìa.";
      if (!textOf(body).trim()) errors.body = "Bài chưa có nội dung.";
      else if ([textOf(body), ...faq.map(({ answer }) => answer)].some((text) => text.includes(TODO_MARK))) errors.body = `Còn dòng gợi ý ${TODO_MARK} chưa viết. Hãy viết hoặc xóa chúng trước khi đăng.`;
      if (faq.some(({ question, answer }) => !question || !answer)) errors.faq = "Mỗi câu hỏi cần có câu trả lời.";
    }
    const photos = [...(cover ? [cover] : []), ...photosIn(body)];
    if ((await Promise.all(photos.map(({ name }) => !isNewsUpload(name) || newsPhotoExists(name)))).includes(false)) errors.body ??= "Có ảnh không còn trên máy chủ. Hãy xóa ảnh đó và tải lên lại.";

    const others = data.articles.filter((article) => article !== existing);
    const wanted = slugify(line(sent.slug, 120));
    if (wanted && wanted !== existing?.slug && others.some(({ slug }) => slug === wanted)) errors.slug = "Đường dẫn này đã có bài khác dùng.";
    if (Object.keys(errors).length > 0) throw new InputError(errors);

    const slug = wanted || uniqueSlug(title, "bai-viet", new Set(others.map((article) => article.slug)));
    // An address belongs to the article that uses it now.
    for (const other of others) if (other.oldSlugs?.includes(slug)) other.oldSlugs = other.oldSlugs.filter((old) => old !== slug);
    const oldSlugs = [...new Set([...(existing?.oldSlugs ?? []), ...(existing?.published && existing.slug !== slug ? [existing.slug] : [])])].filter((old) => old !== slug);

    const article: Article = {
      id: existing?.id ?? data.nextId++,
      slug,
      ...(oldSlugs.length > 0 ? { oldSlugs } : {}),
      title,
      topic: sent.topic,
      published: sent.published === true,
      publishedAt: Number.isNaN(date) ? now : new Date(date).toISOString(),
      updatedAt: now,
      ...(cover ? { cover } : {}),
      excerpt: line(sent.excerpt, 300),
      body,
      faq,
      products: [...new Set(list(sent.products, Number, 12))].filter(Number.isInteger),
      keyword: line(sent.keyword, 100),
      relatedKeywords: [...new Set(list(sent.relatedKeywords, (word) => line(word, 100), 15))].filter(Boolean),
    };
    const author = line(sent.author, 80);
    const seoTitle = line(sent.seoTitle, 200);
    const seoDescription = line(sent.seoDescription, 400);
    if (author) article.author = author;
    if (seoTitle) article.seoTitle = seoTitle;
    if (seoDescription) article.seoDescription = seoDescription;
    if (sent.noindex) article.noindex = true;

    if (existing) data.articles[data.articles.indexOf(existing)] = article;
    else data.articles.push(article);
    return { id: article.id, slug, publishedAt: article.publishedAt, updatedAt: now, published: article.published };
  });
}

export async function deleteArticle(id: number): Promise<Result> {
  return save((data) => {
    data.articles = data.articles.filter((article) => article.id !== id);
    return {};
  });
}

/** Adds a topic when id is null. */
export async function saveTopic(id: string | null, label: string, description: string): Promise<Result> {
  return save((data) => {
    const clean = line(label, 200);
    if (!clean) throw new InputError({ label: "Hãy nhập tên." });
    if (clean.length > 60) throw new InputError({ label: "Tên dài quá 60 ký tự." });
    if (data.topics.some((topic) => topic.id !== id && slugify(topic.label) === slugify(clean))) throw new InputError({ label: `Đã có “${clean}” rồi.` });
    let topic = data.topics.find((other) => other.id === id);
    if (id !== null && !topic) throw new ChangeError("Chủ đề này đã bị xóa.");
    if (!topic) {
      topic = { id: uniqueSlug(clean, "chu-de", new Set(data.topics.map((other) => other.id))), label: clean };
      data.topics.push(topic);
    }
    topic.label = clean;
    topic.description = line(description, 300) || undefined;
    return {};
  });
}

export async function moveTopic(id: string, by: 1 | -1): Promise<Result> {
  return save(({ topics }) => {
    const from = topics.findIndex((topic) => topic.id === id);
    if (from < 0) throw new ChangeError("Chủ đề này đã bị xóa.");
    const to = from + (by === 1 ? 1 : -1);
    if (to >= 0 && to < topics.length) [topics[from], topics[to]] = [topics[to], topics[from]];
    return {};
  });
}

/** Its articles have to go to another topic. */
export async function deleteTopic(id: string, moveTo: string | null): Promise<Result> {
  return save((data) => {
    const homeless = data.articles.filter(({ topic }) => topic === id);
    if (homeless.length > 0 && !data.topics.some((topic) => topic.id === moveTo && topic.id !== id)) throw new ChangeError(`Còn ${homeless.length} bài ở đây. Hãy chọn chủ đề để chuyển sang.`);
    if (data.topics.length < 2) throw new ChangeError("Cần giữ lại ít nhất một chủ đề.");
    data.topics = data.topics.filter((topic) => topic.id !== id);
    for (const article of homeless) article.topic = moveTo!;
    return {};
  });
}

/** Takes "destry.vn" as well as a full address, and keeps only the domain. */
function cleanDomain(value: string) {
  if (!value) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.hostname.includes(".") && !url.username ? url.origin : null;
  } catch {
    return null;
  }
}

/** Takes the code alone or the whole meta tag that Google gives. */
const cleanCode = (value: string) => /content\s*=\s*["']([^"']+)["']/.exec(value)?.[1] ?? value;

export async function saveSite(sent: { url: string; name: string; tagline: string; description: string; googleCode: string; image?: NewsPhoto }): Promise<Result<{ site: SiteData }>> {
  return saveSiteData((data) => {
    const url = cleanDomain(line(sent.url, 200));
    const googleCode = cleanCode(line(sent.googleCode, 300));
    const errors: FieldErrors = {};
    if (url === null) errors.url = "Hãy nhập tên miền, ví dụ destry.vn.";
    if (!line(sent.name, 60)) errors.name = "Hãy nhập tên cửa hàng.";
    if (!/^[\w-]*$/.test(googleCode)) errors.googleCode = "Mã này không đúng. Hãy dán nguyên dòng thẻ meta mà Google đưa.";
    if (Object.keys(errors).length > 0) throw new InputError(errors);
    const site: SiteData = { url: url || undefined, name: line(sent.name, 60), tagline: line(sent.tagline, 80) || undefined, description: line(sent.description, 300), googleCode: googleCode || undefined, image: cleanPhoto(sent.image) };
    Object.assign(data, site);
    return { site };
  });
}
