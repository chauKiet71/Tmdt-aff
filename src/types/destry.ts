/** A second-level category. Products belong to groups, never directly to a category. */
export interface Group {
  /** Part of the shop's addresses, unique across groups and categories. Stays the same when the label changes. */
  id: string;
  label: string;
}

export interface Category extends Group {
  /** Shows the size chart on the product pages. */
  sizes?: boolean;
  groups: Group[];
}

export interface Product {
  /** Also the product code. Never used again after a product is deleted. */
  id: number;
  /** Last part of the product's address. Stays the same when the name changes. */
  slug: string;
  name: string;
  /** Id of its group, which decides the category too. */
  group: string;
  /** Photo names, the main one first; see photoSrc(). There is always at least one. */
  photos: string[];
  /** Shown on the product page, one paragraph per line. A standard sentence takes its place when missing. */
  description?: string;
  /** In whole dong. */
  price: number;
  /** Price before the discount. Set it to put the product on sale; the badge works out the percentage. */
  oldPrice?: number;
  /** Shown as "Đã bán". The first 100 products have their TikTok Shop sales of 30 days here. */
  sold: number;
  /** Where "Mua ngay" leads. */
  buyUrl: string;
  /** Kept in the admin but not shown anywhere in the shop. */
  hidden?: boolean;
}

/** What the shop's pages need; see data/catalog.json. */
export interface CatalogData {
  categories: Category[];
  products: Product[];
}

/** Where on the site a "Mua ngay" button is. */
export type BuyPlace = "list" | "detail" | "quick" | "wishlist" | "article";

/** A visitor's click on "Mua ngay". Whether they bought anything is only known to the shop it leads to. */
export interface BuyClick {
  /** Milliseconds since 1970. */
  time: number;
  /** Id of the product. */
  product: number;
  place: BuyPlace;
}

/** Sent with the contact form. */
export interface Message {
  id: number;
  /** Milliseconds since 1970. */
  time: number;
  name: string;
  email: string;
  subject: string;
  text: string;
  read?: boolean;
}

export interface DealProduct extends Product {
  /** ISO date the countdown runs to. */
  endsAt: string;
}

export interface NewsPhoto {
  /** See newsPhotoSrc(). */
  name: string;
  /** Of the large version, so the page keeps its place while the photo loads. */
  width: number;
  height: number;
  /** What the photo shows, for search engines and screen readers. */
  alt: string;
  caption?: string;
}

export type BodyMark = { type: "bold" | "italic" | "underline" | "strike" } | { type: "link"; attrs: { href: string; nofollow?: boolean } };

/** A piece of an article's text, in the form the editor uses. cleanBody() decides what can be in it. */
export interface BodyNode {
  type: string;
  attrs?: Record<string, string | number | boolean | null>;
  content?: BodyNode[];
  text?: string;
  marks?: BodyMark[];
}

export interface Question {
  question: string;
  answer: string;
}

export interface Article {
  id: number;
  /** Last part of the address. */
  slug: string;
  /** Addresses it had while it was public. They lead to the current one. */
  oldSlugs?: string[];
  title: string;
  /** Id of its topic. */
  topic: string;
  /** False for a draft. A public article with a later date waits for it. */
  published: boolean;
  /** ISO time. */
  publishedAt: string;
  updatedAt: string;
  cover?: NewsPhoto;
  /** Shown in the list, and to search engines when there is no seoDescription. */
  excerpt: string;
  body: BodyNode;
  faq: Question[];
  /** Ids of the products shown beside the article. */
  products: number[];
  /** The shop's name is used when missing. */
  author?: string;
  /** What people should find the article with. */
  keyword: string;
  relatedKeywords: string[];
  /** Title for search engines; the title when missing. */
  seoTitle?: string;
  seoDescription?: string;
  /** Keeps it out of search engines. */
  noindex?: boolean;
}

export interface Topic {
  /** Part of the address. Stays the same when the label changes. */
  id: string;
  label: string;
  /** For search engines, and above the topic's list. */
  description?: string;
}

/** See data/news.json. */
export interface NewsData {
  topics: Topic[];
  articles: Article[];
}

/** What search engines need to know about the whole site; see data/site.json. */
export interface SiteData {
  /** Without a slash at the end, such as https://velore.vn. */
  url?: string;
  name: string;
  /** Follows the name in the home page's title. */
  tagline?: string;
  description: string;
  /** From Google Search Console's "HTML tag" check. */
  googleCode?: string;
  /** Shown when the home page is shared. */
  image?: NewsPhoto;
}

/** An article in the list. */
export interface ArticleSummary extends Pick<Article, "title" | "topic" | "excerpt" | "cover"> {
  href: string;
  topicLabel: string;
  /** Written the Vietnamese way. */
  date: string;
  /** Words to search in, without accents and joined by hyphens. */
  keywords: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface MenuGroup {
  label: string;
  href?: string;
  links: NavLink[];
}
