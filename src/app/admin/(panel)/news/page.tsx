import { NewsTable } from "@/components/admin/news/NewsTable";
import { reportNews } from "@/lib/destry/news-report";
import { readNews } from "@/lib/destry/news-store";
import { requireAdmin } from "@/lib/destry/session";

export default async function NewsRoute() {
  await requireAdmin();
  const [report, { topics }] = await Promise.all([reportNews(), readNews()]);
  const rows = report.map(({ article: { id, title, slug, topic, keyword, cover, publishedAt, noindex }, status, seo }) => ({ id, title, slug, topic, keyword, cover, publishedAt, noindex, status, score: seo.score }));
  return <NewsTable rows={rows} topics={topics} />;
}
