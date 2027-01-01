import { SeoOverview } from "@/components/admin/news/SeoOverview";
import { readShop } from "@/lib/destry/catalog-store";
import { reportNews } from "@/lib/destry/news-report";
import { readNews } from "@/lib/destry/news-store";
import { requireAdmin } from "@/lib/destry/session";
import { readSite, siteUrl } from "@/lib/destry/site-store";

export default async function SeoRoute() {
  await requireAdmin();
  const [report, { products }, { topics }, site] = await Promise.all([reportNews(), readShop(), readNews(), readSite()]);
  return <SeoOverview report={report} products={products} topics={topics} site={site} address={siteUrl(site)} />;
}
