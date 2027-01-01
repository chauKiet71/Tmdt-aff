"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import type { ArticleSummary } from "@/types/destry";
import { topicHref } from "./blog";
import { slugify } from "./catalog";
import { page } from "./data";
import { NewsImage } from "./NewsImage";
import { Pagination } from "./Pagination";
import { reveal } from "./reveal-props";
import { SiteLink } from "./SiteLink";

const PAGE_SIZE = 9;

function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <article className="blog-single-post-wrapper">
      <SiteLink className="blog-overlay" href={article.href} tabIndex={-1} aria-hidden="true">
        {article.cover && <NewsImage photo={article.cover} sizes="(min-width: 992px) 370px, (min-width: 768px) 50vw, 100vw" />}
      </SiteLink>
      <div className="blog-content">
        <div className="post-meta">
          <span><SiteLink href={topicHref(article.topic)}>{article.topicLabel}</SiteLink></span>
          <span>{article.date}</span>
        </div>
        <h3 className="title"><SiteLink href={article.href}>{article.title}</SiteLink></h3>
        <p>{article.excerpt}</p>
        <SiteLink href={article.href} className="link" aria-label={`Đọc tiếp: ${article.title}`}>Đọc tiếp</SiteLink>
      </div>
    </article>
  );
}

/** Reads the search words from the address, so the article pages can lead here. */
export function BlogListFromAddress({ articles }: { articles: ArticleSummary[] }) {
  const address = useSearchParams();
  const search = address.get("tim")?.trim() ?? "";
  const words = slugify(search).split("-").filter(Boolean);
  const found = articles.filter((article) => {
    const keywords = article.keywords.split("-");
    return words.every((word) => keywords.includes(word));
  });
  const filter = search && `Tìm kiếm: “${search}”`;
  return <BlogList key={filter} articles={found} filter={filter} />;
}

export function BlogList({ articles, filter, intro }: { articles: ArticleSummary[]; filter?: string; intro?: string }) {
  const top = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(1);
  const pages = Math.ceil(articles.length / PAGE_SIZE);
  const visible = articles.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const goTo = (target: number) => {
    setCurrent(target);
    top.current?.scrollIntoView();
  };

  return (
    <section className="section section-margin">
      <div className="container blog-list" ref={top}>
        {intro && <p className="blog-intro">{intro}</p>}
        {filter && (
          <p className="blog-filter" role="status">
            <span>{filter} ({articles.length} bài)</span>
            <SiteLink href={page("blog")}>Xem tất cả bài viết</SiteLink>
          </p>
        )}
        {articles.length === 0 && <p className="blog-empty">Chưa có bài viết nào phù hợp. Hãy thử từ khóa ngắn hơn, ví dụ “khăn” hoặc “túi”.</p>}
        <div className="blog-grid">
          {visible.map((article, i) => (
            <div key={article.href} {...reveal("up", 200 + (i % 3) * 100)}><ArticleCard article={article} /></div>
          ))}
        </div>
        {pages > 1 && <div className="blog-pagination"><Pagination label="Trang tin tức" pages={pages} current={current} onChange={goTo} /></div>}
      </div>
    </section>
  );
}
