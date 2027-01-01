import { CategoryManager } from "@/components/admin/CategoryManager";
import { readCatalog } from "@/lib/destry/catalog-store";
import { requireAdmin } from "@/lib/destry/session";

export default async function CategoriesRoute() {
  await requireAdmin();
  const { categories, products } = await readCatalog();
  const counts: Record<string, number> = {};
  for (const { group } of products) counts[group] = (counts[group] ?? 0) + 1;
  return <div className="max-w-4xl"><CategoryManager categories={categories} counts={counts} /></div>;
}
