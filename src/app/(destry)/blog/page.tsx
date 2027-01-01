import { Suspense } from "react";
import { summarize } from "@/components/sites/htmldemo-destry/blog";
import { BlogList, BlogListFromAddress } from "@/components/sites/htmldemo-destry/BlogList";
import { Breadcrumb } from "@/components/sites/htmldemo-destry/Breadcrumb";
import { getNews } from "@/lib/destry/news-store";
import { pageMeta } from "@/lib/destry/page-meta";

export const generateMetadata = () => pageMeta({ title: "Tin tức", description: "Mẹo làm đẹp, phối đồ, chọn phụ kiện, đồ cho bé và mua sắm online.", path: "/blog" });

export default async function BlogRoute() {
  const { articles, topics } = await getNews();
  const summaries = articles.map((article) => summarize(article, topics));
  return (
    <>
      <Breadcrumb title="Tin tức" />
      <Suspense fallback={<BlogList articles={summaries} />}>
        <BlogListFromAddress articles={summaries} />
      </Suspense>
    </>
  );
}
