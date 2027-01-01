import type { BodyMark, BodyNode, NewsPhoto } from "@/types/destry";

/** The text of an article is stored as the editor's own tree. Everything here works on both sides, browser and server. */

const BLOCKS = new Set(["paragraph", "heading", "bulletList", "orderedList", "listItem", "blockquote", "photo", "product", "table", "tableRow", "tableHeader", "tableCell", "hardBreak", "horizontalRule"]);
const MARKS = new Set(["bold", "italic", "underline", "strike"]);
const MAX_DEPTH = 12;

/** Marks a line of an outline that still has to be written. */
export const TODO_MARK = "✎";

/** Pages of this shop start with a slash; anything else needs a scheme that cannot run code. */
export function cleanHref(value: unknown) {
  const href = String(value ?? "").trim();
  if (/^\/(?![/\\])/.test(href) || /^#[\w-]+$/.test(href)) return href;
  if (/^(mailto|tel):\S+$/i.test(href)) return href;
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

const whole = (value: unknown, max: number) => Math.min(max, Math.max(1, Math.round(Number(value)) || 1));
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

export function cleanPhoto(value: unknown): NewsPhoto | undefined {
  if (!isObject(value) || typeof value.name !== "string" || !/^[a-z0-9-]{1,100}$/.test(value.name)) return undefined;
  const photo: NewsPhoto = { name: value.name, width: whole(value.width, 10_000), height: whole(value.height, 10_000), alt: String(value.alt ?? "").trim().slice(0, 250) };
  const caption = String(value.caption ?? "").trim().slice(0, 300);
  return caption ? { ...photo, caption } : photo;
}

function cleanMark(value: unknown): BodyMark | null {
  if (!isObject(value)) return null;
  if (typeof value.type === "string" && MARKS.has(value.type)) return { type: value.type as "bold" };
  if (value.type !== "link" || !isObject(value.attrs)) return null;
  const href = cleanHref(value.attrs.href);
  return href ? { type: "link", attrs: { href, ...(value.attrs.nofollow ? { nofollow: true } : {}) } } : null;
}

function cleanNode(value: unknown, depth: number): BodyNode[] {
  if (!isObject(value) || depth > MAX_DEPTH) return [];
  if (value.type === "text") {
    if (typeof value.text !== "string" || !value.text) return [];
    const marks = Array.isArray(value.marks) ? value.marks.map(cleanMark).filter((mark) => mark !== null) : [];
    return [{ type: "text", text: value.text, ...(marks.length > 0 ? { marks } : {}) }];
  }
  if (typeof value.type !== "string" || !BLOCKS.has(value.type)) return [];

  const attrs = isObject(value.attrs) ? value.attrs : {};
  const node: BodyNode = { type: value.type };
  if (value.type === "photo") {
    const photo = cleanPhoto(attrs);
    return photo ? [{ ...node, attrs: { ...photo } }] : [];
  }
  if (value.type === "product") return Number.isInteger(attrs.id) ? [{ ...node, attrs: { id: Number(attrs.id) } }] : [];
  if (value.type === "heading") node.attrs = { level: attrs.level === 3 ? 3 : 2 };
  if (value.type === "orderedList" && Number(attrs.start) > 1) node.attrs = { start: whole(attrs.start, 9999) };
  if (value.type === "tableHeader" || value.type === "tableCell") node.attrs = { colspan: whole(attrs.colspan, 20), rowspan: whole(attrs.rowspan, 50) };
  const content = Array.isArray(value.content) ? value.content.flatMap((child) => cleanNode(child, depth + 1)) : [];
  if (content.length > 0) node.content = content;
  return [node];
}

/** Keeps only what the shop can show. The page builds its HTML from this, so nothing else can get into it. */
export const cleanBody = (value: unknown): BodyNode => ({
  type: "doc",
  content: isObject(value) && Array.isArray(value.content) ? value.content.flatMap((child) => cleanNode(child, 1)) : [],
});

export function walk(node: BodyNode, visit: (node: BodyNode) => void) {
  visit(node);
  node.content?.forEach((child) => walk(child, visit));
}

export function textOf(node: BodyNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return " ";
  return (node.content ?? []).map(textOf).join(node.content?.some(({ type }) => type === "text") ? "" : " ");
}

export function photosIn(body: BodyNode) {
  const photos: NewsPhoto[] = [];
  walk(body, ({ type, attrs }) => { if (type === "photo") photos.push(attrs as unknown as NewsPhoto); });
  return photos;
}

export function linksIn(body: BodyNode) {
  const links: { href: string; nofollow: boolean }[] = [];
  walk(body, ({ marks }) => marks?.forEach((mark) => { if (mark.type === "link") links.push({ href: mark.attrs.href, nofollow: mark.attrs.nofollow === true }); }));
  // One link over bold and plain text is stored in pieces.
  return links.filter(({ href }, i) => links[i - 1]?.href !== href);
}

export function productsIn(body: BodyNode) {
  const ids: number[] = [];
  walk(body, ({ type, attrs }) => { if (type === "product") ids.push(Number(attrs?.id)); });
  return ids;
}

/** Shown in lists and as the description when none was written. */
export function openingOf(body: BodyNode, length = 155) {
  const text = textOf(body.content?.find(({ type, content }) => type === "paragraph" && content) ?? body).replace(/\s+/g, " ").trim();
  return text.length <= length ? text : `${text.slice(0, length).replace(/\s+\S*$/, "")}...`;
}
