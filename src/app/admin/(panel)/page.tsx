import { Overview } from "@/components/admin/Overview";
import { readCatalog } from "@/lib/destry/catalog-store";
import { requireAdmin } from "@/lib/destry/session";

export default async function AdminRoute() {
  await requireAdmin();
  const { categories, products } = await readCatalog();
  return <Overview categories={categories} products={products} />;
}
