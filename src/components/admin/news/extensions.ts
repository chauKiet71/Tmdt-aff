import { Link } from "@tiptap/extension-link";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { mergeAttributes, Node } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { newsPhotoSrc } from "@/components/sites/htmldemo-destry/blog";
import { photoSrc } from "@/components/sites/htmldemo-destry/catalog";
import type { Product } from "@/types/destry";

/** The parts an article can have. cleanBody() has the same list for the server. */

/** Main headings only: the title of the article is the page's h1. Text pasted from Word or Google Docs starts at h1. */
const Heading = Node.create({
  name: "heading",
  group: "block",
  content: "inline*",
  defining: true,
  addAttributes: () => ({ level: { default: 2, rendered: false } }),
  parseHTML: () => [
    { tag: "h1", attrs: { level: 2 } },
    { tag: "h2", attrs: { level: 2 } },
    ...["h3", "h4", "h5", "h6"].map((tag) => ({ tag, attrs: { level: 3 } })),
  ],
  renderHTML: ({ node, HTMLAttributes }) => [`h${node.attrs.level}`, HTMLAttributes, 0],
});

const Photo = Node.create({
  name: "photo",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ name: { default: "" }, width: { default: 1 }, height: { default: 1 }, alt: { default: "" }, caption: { default: "" } }),
  parseHTML: () => [{ tag: "figure[data-photo]", getAttrs: (element) => JSON.parse(element.dataset.photo ?? "{}") }],
  renderHTML: ({ node: { attrs } }) => [
    "figure",
    { "data-photo": JSON.stringify(attrs) },
    ["img", { src: newsPhotoSrc({ name: attrs.name }), alt: attrs.alt }],
    ["figcaption", attrs.alt ? {} : { "data-missing": "" }, attrs.caption || (attrs.alt ? `Mô tả: ${attrs.alt}` : "Chưa có mô tả. Bấm vào ảnh để viết.")],
  ],
});

const ProductNode = Node.create<{ products: Product[] }>({
  name: "product",
  group: "block",
  atom: true,
  draggable: true,
  addOptions: () => ({ products: [] }),
  addAttributes: () => ({ id: { default: 0, rendered: false } }),
  parseHTML: () => [{ tag: "div[data-product]", getAttrs: (element) => ({ id: Number(element.dataset.product) }) }],
  renderHTML({ node, HTMLAttributes }) {
    const product = this.options.products.find(({ id }) => id === node.attrs.id);
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-product": String(node.attrs.id) }),
      ...(product ? [["img", { src: photoSrc(product.photos[0], "small-product"), alt: "" }] as const] : []),
      ["span", {}, product ? product.name : "Sản phẩm này đã bị xóa hoặc đang ẩn"],
    ];
  },
});

const ArticleLink = Link.extend({
  addAttributes: () => ({
    href: { default: null },
    nofollow: {
      default: false,
      parseHTML: (element: HTMLElement) => element.getAttribute("rel")?.includes("nofollow") ?? false,
      renderHTML: ({ nofollow }: { nofollow?: boolean }) => (nofollow ? { rel: "nofollow" } : {}),
    },
  }),
});

export const articleExtensions = (products: Product[]) => [
  StarterKit.configure({ heading: false, code: false, codeBlock: false, link: false }),
  Heading,
  Photo,
  ProductNode.configure({ products }),
  ArticleLink.configure({ openOnClick: false, HTMLAttributes: {} }),
  TableKit.configure({ table: { resizable: false } }),
  Placeholder.configure({ placeholder: "Viết nội dung ở đây, hoặc dán từ Word, Google Docs..." }),
];
