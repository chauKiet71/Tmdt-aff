import { slugify } from "@/components/sites/htmldemo-destry/catalog";
import type { Article, BodyNode } from "@/types/destry";
import { linksIn, openingOf, photosIn, productsIn, textOf, TODO_MARK, walk } from "./article-body";

/**
 * Checks an article the way SEO plugins do. The limits are common practice, not Google's own rules: Google publishes
 * no ideal length or keyword density. It runs in the editor while typing and on the server for the lists.
 */

/** "Hoà" and "hòa" are the same word written by two keyboards: the tone mark moves to one fixed place. */
const sameTones = (text: string) => text.normalize("NFD").replace(/([ouOU])([\u0300\u0301\u0303\u0309\u0323])([aeyAEY])/g, "$1$3$2").normalize("NFC");
const plain = (text: string) => sameTones(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export const wordsOf = (text: string) => plain(text).split(" ").filter(Boolean);
const timesIn = (text: string, phrase: string) => (phrase ? ` ${plain(text).replaceAll(" ", "  ")} `.split(` ${plain(phrase).replaceAll(" ", "  ")} `).length - 1 : 0);

export const TITLE_LIMIT = 60;
export const DESCRIPTION_LIMIT = 160;

export type CheckState = "good" | "fair" | "bad";
export interface Check {
  id: string;
  group: "keyword" | "content" | "page";
  state: CheckState;
  /** What was found. */
  label: string;
  /** What to do about it. Empty when it is good. */
  advice: string;
  weight: number;
}

export type SeoInput = Pick<Article, "title" | "slug" | "excerpt" | "body" | "faq" | "cover" | "keyword" | "relatedKeywords" | "seoTitle" | "seoDescription" | "products"> & { id: number | null };

export interface SeoContext {
  articles: Pick<Article, "id" | "title" | "keyword">[];
  /** Addresses that exist in the shop, to find broken links. */
  paths: ReadonlySet<string>;
}

export interface SeoResult {
  score: number;
  checks: Check[];
  words: number;
  minutes: number;
}

export const stateOf = (score: number): CheckState => (score >= 80 ? "good" : score >= 50 ? "fair" : "bad");

const GRADES = { good: 1, fair: 0.5, bad: 0 };

/** Longest stretch of words without a heading. */
function longestSection(body: BodyNode) {
  let longest = 0;
  let current = 0;
  for (const node of body.content ?? []) {
    if (node.type === "heading") current = 0;
    else current += wordsOf(textOf(node)).length;
    longest = Math.max(longest, current);
  }
  return longest;
}

/** The article without the outline's lines that say what to write, so that they earn no points. */
const writtenPart = (node: BodyNode): BodyNode => ({
  ...node,
  content: node.content?.filter((child) => child.type !== "paragraph" || !textOf(child).includes(TODO_MARK)).map(writtenPart),
});

export function analyze(article: SeoInput, { articles, paths }: SeoContext): SeoResult {
  const { faq, cover, keyword } = article;
  const body = writtenPart(article.body);
  const unwritten = [textOf(article.body), ...faq.map(({ answer }) => answer)].some((part) => part.includes(TODO_MARK));
  const checks: Check[] = [];
  const add = (group: Check["group"], id: string, weight: number, state: CheckState, label: string, advice = "") => checks.push({ id, group, weight, state, label, advice: state === "good" ? "" : advice });

  const title = article.seoTitle || article.title;
  const description = article.seoDescription || article.excerpt || openingOf(body);
  const paragraphs: string[] = [];
  const headings: { level: number; text: string }[] = [];
  let lists = 0;
  walk(body, (node) => {
    if (node.type === "paragraph") paragraphs.push(textOf(node));
    if (node.type === "heading") headings.push({ level: Number(node.attrs?.level), text: textOf(node) });
    if (node.type === "bulletList" || node.type === "orderedList" || node.type === "table") lists++;
  });
  const text = [textOf(body), ...faq.flatMap(({ question, answer }) => [question, answer])].join(" ");
  const words = wordsOf(text).length;
  const opening = wordsOf(textOf(body)).slice(0, 100).join(" ");
  const photos = photosIn(body);

  // Keyword
  if (!wordsOf(keyword).length) {
    add("keyword", "keyword", 40, "bad", "Chưa có từ khóa chính", "Điền cụm từ mà bạn muốn khách gõ trên Google để tìm ra bài này.");
  } else {
    const twin = articles.find((other) => other.id !== article.id && plain(other.keyword) === plain(keyword));
    add("keyword", "keyword-unique", 6, twin ? "bad" : "good", twin ? `Trùng từ khóa với bài “${twin.title}”` : "Chưa bài nào khác dùng từ khóa này", "Hai bài cùng từ khóa sẽ giành thứ hạng của nhau. Hãy đổi từ khóa hoặc gộp hai bài.");
    const inTitle = timesIn(title, keyword) > 0;
    const early = plain(title).indexOf(plain(keyword)) <= 30;
    add("keyword", "keyword-title", 10, inTitle ? (early ? "good" : "fair") : "bad", inTitle ? (early ? "Từ khóa nằm ở đầu tiêu đề Google" : "Từ khóa nằm ở cuối tiêu đề Google") : "Tiêu đề Google chưa có từ khóa", "Đưa từ khóa vào tiêu đề Google, càng gần đầu càng tốt.");
    add("keyword", "keyword-description", 4, timesIn(description, keyword) > 0 ? "good" : "bad", timesIn(description, keyword) > 0 ? "Mô tả Google có từ khóa" : "Mô tả Google chưa có từ khóa", "Google in đậm từ khóa trong phần mô tả, khách dễ bấm hơn.");
    const inSlug = `-${article.slug}-`.includes(`-${slugify(keyword)}-`);
    add("keyword", "keyword-slug", 5, inSlug ? "good" : "fair", inSlug ? "Đường dẫn có từ khóa" : "Đường dẫn chưa có từ khóa", "Đường dẫn ngắn, có từ khóa là tốt nhất. Bài đã lên Google lâu thì không cần đổi.");
    const inOpening = timesIn(opening, keyword) > 0;
    add("keyword", "keyword-opening", 6, inOpening ? "good" : "bad", inOpening ? "Từ khóa có trong đoạn mở đầu" : "100 chữ đầu chưa có từ khóa", "Nhắc tới từ khóa ngay ở đoạn mở đầu để người đọc biết mình vào đúng bài.");
    const inHeading = [...headings.map((heading) => heading.text), ...faq.map(({ question }) => question)].some((heading) => timesIn(heading, keyword) > 0);
    add("keyword", "keyword-heading", 5, inHeading ? "good" : "bad", inHeading ? "Có tiêu đề mục chứa từ khóa" : "Chưa tiêu đề mục nào chứa từ khóa", "Thêm từ khóa vào ít nhất một tiêu đề mục, nếu đọc vẫn tự nhiên.");
    const times = timesIn(text, keyword);
    // A few words tell nothing about how often is too often.
    const share = words >= 100 ? (times * wordsOf(keyword).length * 100) / words : 0;
    const enough = times >= Math.max(2, Math.round(words / 400));
    add("keyword", "keyword-count", 6, share > 6 ? "bad" : share > 4 || !enough ? "fair" : "good", `Từ khóa xuất hiện ${times} lần trong ${words.toLocaleString("vi-VN")} chữ`, share > 4 ? "Lặp quá nhiều, đọc bị gượng và Google có thể xem là nhồi từ khóa. Hãy thay bớt bằng từ khác." : "Nhắc lại từ khóa thêm vài lần ở những chỗ hợp lý.");
    const missing = article.relatedKeywords.filter((related) => timesIn(text, related) === 0);
    if (article.relatedKeywords.length > 0) add("keyword", "keyword-related", 4, missing.length === 0 ? "good" : missing.length < article.relatedKeywords.length ? "fair" : "bad", missing.length === 0 ? "Bài có đủ các từ khóa phụ" : `Chưa có: ${missing.join(", ")}`, "Viết thêm ý cho các từ khóa phụ còn thiếu.");
  }

  // Content
  add("content", "length", 10, words >= 900 ? "good" : words >= 500 ? "fair" : "bad", `Bài dài ${words.toLocaleString("vi-VN")} chữ`, "Google không quy định độ dài, nhưng bài trả lời đủ ý thường từ 900 chữ. Hãy thêm ví dụ, bảng so sánh hoặc câu hỏi thường gặp.");
  const main = headings.filter(({ level }) => level === 2).length;
  const section = longestSection(body);
  add("content", "headings", 6, main >= 2 && section <= 350 ? "good" : main >= 1 ? "fair" : "bad", main === 0 ? "Chưa có tiêu đề mục" : section > 350 ? `Có đoạn dài ${section} chữ không có tiêu đề mục` : `Có ${main} mục lớn`, "Chia bài thành nhiều mục, mỗi mục một ý. Trang bài viết tự tạo mục lục từ các tiêu đề này.");
  const longest = Math.max(0, ...paragraphs.map((paragraph) => wordsOf(paragraph).length));
  add("content", "paragraphs", 4, longest <= 120 ? "good" : longest <= 180 ? "fair" : "bad", longest <= 120 ? "Các đoạn văn ngắn gọn" : `Đoạn dài nhất có ${longest} chữ`, "Tách đoạn dài thành các đoạn dưới 120 chữ để dễ đọc trên điện thoại.");
  const sentences = paragraphs.flatMap((paragraph) => paragraph.split(/[.!?…]+(?=\s|$)/)).map((sentence) => wordsOf(sentence).length).filter(Boolean);
  const long = sentences.length > 0 ? sentences.filter((count) => count > 35).length / sentences.length : 0;
  add("content", "sentences", 3, long <= 0.1 ? "good" : long <= 0.25 ? "fair" : "bad", long <= 0.1 ? "Câu văn dễ đọc" : `${Math.round(long * 100)}% số câu dài hơn 35 chữ`, "Cắt câu dài thành hai câu.");
  const unnamed = photos.filter(({ alt }) => !alt).length + (cover && !cover.alt ? 1 : 0);
  add("content", "photos", 5, photos.length > 0 ? "good" : "bad", photos.length > 0 ? `Có ${photos.length} ảnh trong bài` : "Trong bài chưa có ảnh", "Thêm ít nhất một ảnh minh họa, tốt nhất là ảnh bạn tự chụp.");
  add("content", "alts", 5, unnamed === 0 ? "good" : "bad", unnamed === 0 ? "Ảnh nào cũng có mô tả" : `${unnamed} ảnh chưa có mô tả`, "Bấm vào ảnh rồi viết ngắn gọn trong ảnh có gì. Google Hình ảnh dựa vào dòng này.");
  const links = linksIn(body).map(({ href }) => href);
  const inside = links.filter((href) => href.startsWith("/"));
  const broken = [...new Set(inside)].filter((href) => !paths.has(href.split(/[?#]/)[0]));
  const internal = new Set([...inside, ...productsIn(body).map(String)]).size;
  add("content", "links", 7, internal >= 2 ? "good" : internal === 1 ? "fair" : "bad", internal > 0 ? `Có ${internal} liên kết tới bài hoặc sản phẩm của bạn` : "Chưa liên kết tới bài hoặc sản phẩm nào", "Chèn ít nhất hai liên kết tới bài viết và sản phẩm liên quan. Google dùng chúng để tìm và hiểu các trang khác.");
  if (broken.length > 0) add("content", "broken", 6, "bad", `Liên kết hỏng: ${broken.join(", ")}`, "Trang này không tồn tại hoặc đang ẩn. Hãy sửa hoặc bỏ liên kết.");
  add("content", "structure", 3, lists > 0 || faq.length > 0 ? "good" : "fair", lists > 0 || faq.length > 0 ? "Có danh sách, bảng hoặc hỏi đáp" : "Chưa có danh sách, bảng hoặc hỏi đáp", "Google hay lấy danh sách, bảng và câu trả lời ngắn để hiện ngay trên đầu kết quả.");
  if (unwritten) add("content", "todo", 10, "bad", `Còn dòng gợi ý ${TODO_MARK} chưa viết`, "Thay các dòng gợi ý của dàn ý bằng nội dung của bạn.");

  // Page
  const titleLength = title.trim().length;
  add("page", "title-length", 5, titleLength >= 30 && titleLength <= TITLE_LIMIT ? "good" : titleLength >= 15 && titleLength <= TITLE_LIMIT + 10 ? "fair" : "bad", `Tiêu đề Google dài ${titleLength} ký tự`, titleLength > TITLE_LIMIT ? `Google thường cắt phần sau ${TITLE_LIMIT} ký tự. Hãy viết một tiêu đề Google ngắn hơn.` : "Tiêu đề 30 đến 60 ký tự tận dụng được chỗ trên Google.");
  const descriptionLength = description.trim().length;
  add("page", "description-length", 4, descriptionLength >= 100 && descriptionLength <= DESCRIPTION_LIMIT ? "good" : descriptionLength >= 60 && descriptionLength <= DESCRIPTION_LIMIT + 20 ? "fair" : "bad", `Mô tả Google dài ${descriptionLength} ký tự`, descriptionLength > DESCRIPTION_LIMIT ? "Phần cuối sẽ bị Google cắt. Hãy rút còn dưới 160 ký tự." : "Viết 100 đến 160 ký tự, nói rõ người đọc nhận được gì.");
  const twinTitle = articles.find((other) => other.id !== article.id && plain(other.title) === plain(article.title));
  if (twinTitle) add("page", "title-unique", 5, "bad", "Có bài khác trùng tiêu đề", "Mỗi bài cần một tiêu đề riêng.");
  add("page", "slug", 2, article.slug.length <= 75 ? "good" : "fair", article.slug.length <= 75 ? "Đường dẫn gọn" : `Đường dẫn dài ${article.slug.length} ký tự`, "Rút đường dẫn còn vài chữ chính.");
  add("page", "cover", 4, cover ? "good" : "bad", cover ? "Có ảnh bìa" : "Chưa có ảnh bìa", "Ảnh bìa hiện ở trang tin tức và khi chia sẻ lên Facebook, Zalo.");
  add("page", "products", 2, article.products.length + productsIn(body).length > 0 ? "good" : "fair", article.products.length + productsIn(body).length > 0 ? "Có gắn sản phẩm" : "Chưa gắn sản phẩm nào", "Gắn sản phẩm liên quan để người đọc có chỗ mua.");

  const total = checks.reduce((sum, { weight }) => sum + weight, 0);
  const earned = checks.reduce((sum, { weight, state }) => sum + weight * GRADES[state], 0);
  // An empty page has no long paragraphs and no photos without a description, but that is no merit.
  const score = words < 30 ? Math.min(10, Math.round((earned / total) * 100)) : Math.round((earned / total) * 100);
  return { score, checks, words, minutes: Math.max(1, Math.round(words / 250)) };
}
