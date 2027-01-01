import { TopicManager } from "@/components/admin/news/TopicManager";
import { readNews } from "@/lib/destry/news-store";
import { requireAdmin } from "@/lib/destry/session";

export default async function TopicsRoute() {
  await requireAdmin();
  const { topics, articles } = await readNews();
  const counts: Record<string, number> = {};
  for (const { topic } of articles) counts[topic] = (counts[topic] ?? 0) + 1;
  return <TopicManager topics={topics} counts={counts} />;
}
