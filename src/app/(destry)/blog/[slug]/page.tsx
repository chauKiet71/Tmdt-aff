import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ArticlePage } from "@/components/sites/htmldemo-destry/ArticlePage";
import { articleHref, topicHref } from "@/components/sites/htmldemo-destry/blog";
import { Breadcrumb } from "@/components/sites/htmldemo-destry/Breadcrumb";
import { JsonLd } from "@/components/sites/htmldemo-destry/JsonLd";
import { getNews } from "@/lib/destry/news-store";
import { articleData, articleMeta } from "@/lib/destry/page-meta";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Articles written after the build get their page on the first visit. */
export const generateStaticParams = async () => (await getNews()).articles.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = (await getNews()).find((await params).slug);
  return article ? articleMeta(article) : {};
}

export default async function ArticleRoute({ params }: Props) {
  const { slug } = await params;
  const { find, findMoved, topicOf } = await getNews();
  const article = find(slug);
  if (!article) {
    const moved = findMoved(slug);
    if (moved) permanentRedirect(articleHref(moved));
    notFound();
  }
  const topic = topicOf(article);
  return (
    <>
      <JsonLd data={await articleData(article)} />
      <Breadcrumb title="Tin tức" current="Bài viết" plain trail={[{ label: "Tin tức", href: "/blog" }, ...(topic ? [{ label: topic.label, href: topicHref(topic.id) }] : [])]} />
      <ArticlePage key={slug} article={article} />
    </>
  );
}
