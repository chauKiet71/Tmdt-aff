import "server-only";
import type { Metadata } from "next";
import { articleHref, excerptOf, newsPhotoSrc, topicHref } from "@/components/sites/htmldemo-destry/blog";
import { photoSrc, productHref } from "@/components/sites/htmldemo-destry/catalog";
import type { Article, NavLink, Product, SiteData } from "@/types/destry";
import { getNews } from "./news-store";
import { readSite, siteUrl } from "./site-store";

/** Full addresses need a domain. Until there is one, the pages work with this computer's. */
export const baseUrl = (site: SiteData) => siteUrl(site) ?? "http://localhost:3000";

interface PageMeta {
  /** The site's name is added to it. Leave it out for the home page. */
  title?: string;
  /** The exact title, without the site's name. */
  exactTitle?: string;
  description?: string;
  path: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
  noindex?: boolean;
}

/** Title, description, the page's one true address, and the preview for Facebook, Zalo and others. */
export async function pageMeta({ title, exactTitle, description, path, image, noindex }: PageMeta): Promise<Metadata> {
  const { name } = await readSite();
  const shown = exactTitle ?? (title ? `${title} - ${name}` : name);
  return {
    ...(exactTitle ? { title: { absolute: exactTitle } } : title ? { title } : {}),
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: { title: shown, description, url: path, siteName: name, locale: "vi_VN", type: "website", images: image && [image] },
    twitter: { card: image ? "summary_large_image" : "summary", title: shown, description, images: image && [image.url] },
  };
}

export async function articleMeta(article: Article): Promise<Metadata> {
  const { cover, seoTitle, title, seoDescription, publishedAt, updatedAt, noindex } = article;
  const { topicOf } = await getNews();
  const meta = await pageMeta({
    exactTitle: seoTitle ?? title,
    description: seoDescription ?? excerptOf(article),
    path: articleHref(article),
    image: cover && { url: newsPhotoSrc(cover), width: cover.width, height: cover.height, alt: cover.alt },
    noindex,
  });
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: publishedAt, modifiedTime: updatedAt, section: topicOf(article)?.label } };
}

const crumbs = (base: string, trail: NavLink[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ label: "Trang chủ", href: "/" }, ...trail].map(({ label, href }, i) => ({ "@type": "ListItem", position: i + 1, name: label, item: `${base}${href}` })),
});

export async function articleData(article: Article) {
  const site = await readSite();
  const base = baseUrl(site);
  const topic = (await getNews()).topicOf(article);
  const url = `${base}${articleHref(article)}`;
  const publisher = { "@type": "Organization", name: site.name, url: base };
  return {
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: article.title,
        description: article.seoDescription ?? excerptOf(article),
        image: article.cover && [`${base}${newsPhotoSrc(article.cover)}`],
        datePublished: article.publishedAt,
        dateModified: Date.parse(article.updatedAt) > Date.parse(article.publishedAt) ? article.updatedAt : article.publishedAt,
        author: article.author ? { "@type": "Person", name: article.author } : publisher,
        publisher,
        mainEntityOfPage: url,
        articleSection: topic?.label,
        inLanguage: "vi",
      },
      crumbs(base, [{ label: "Tin tức", href: "/blog" }, ...(topic ? [{ label: topic.label, href: topicHref(topic.id) }] : []), { label: article.title, href: articleHref(article) }]),
      ...(article.faq.length > 0
        ? [{ "@type": "FAQPage", mainEntity: article.faq.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) }]
        : []),
    ],
  };
}

export async function productData(product: Product, description: string) {
  const site = await readSite();
  const base = baseUrl(site);
  const url = `${base}${productHref(product)}`;
  return {
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        description,
        image: product.photos.map((photo) => `${base}${photoSrc(photo, "large-size")}`),
        url,
        offers: { "@type": "Offer", price: product.price, priceCurrency: "VND", url },
      },
      crumbs(base, [{ label: "Cửa hàng", href: "/shop-grid" }, { label: product.name, href: productHref(product) }]),
    ],
  };
}

export async function siteData() {
  const site = await readSite();
  const base = baseUrl(site);
  return { "@graph": [{ "@type": "WebSite", name: site.name, url: base, inLanguage: "vi" }, { "@type": "Organization", name: site.name, url: base, description: site.description || undefined }] };
}
