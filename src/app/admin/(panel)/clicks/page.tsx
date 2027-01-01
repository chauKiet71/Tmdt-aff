import { ClickOverview } from "@/components/admin/ClickOverview";
import { readCatalog } from "@/lib/destry/catalog-store";
import { readClicks } from "@/lib/destry/click-log";
import { requireAdmin } from "@/lib/destry/session";

export default async function ClicksRoute({ searchParams }: { searchParams: Promise<{ ky?: string | string[] }> }) {
  await requireAdmin();
  const [{ products }, { clicks, now }, { ky }] = await Promise.all([readCatalog(), readClicks(), searchParams]);
  return <ClickOverview products={products} clicks={clicks} now={now} period={String(ky ?? "")} />;
}
