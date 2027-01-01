import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { summarize, topicHref } from "@/components/sites/htmldemo-destry/blog";
import { BlogList } from "@/components/sites/htmldemo-destry/BlogList";
import { Breadcrumb } from "@/components/sites/htmldemo-destry/Breadcrumb";
import { getNews } from "@/lib/destry/news-store";
import { pageMeta } from "@/lib/destry/page-meta";

interface Props {
  params: Promise<{ topic: string }>;
}

export const generateStaticParams = async () => (await getNews()).topics.map(({ id }) => ({ topic: id }));

const findTopic = async ({ params }: Props) => {
  const { topic: id } = await params;
  return (await getNews()).topics.find((topic) => topic.id === id);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const topic = await findTopic(props);
  return topic ? pageMeta({ title: topic.label, description: topic.description ?? `Các bài viết về ${topic.label.toLowerCase()}.`, path: topicHref(topic.id) }) : {};
}

export default async function TopicRoute(props: Props) {
  const topic = await findTopic(props);
  if (!topic) notFound();
  const { articles, topics } = await getNews();
  return (
    <>
      <Breadcrumb title={topic.label} trail={[{ label: "Tin tức", href: "/blog" }]} />
      <BlogList articles={articles.filter((article) => article.topic === topic.id).map((article) => summarize(article, topics))} intro={topic.description} />
    </>
  );
}
