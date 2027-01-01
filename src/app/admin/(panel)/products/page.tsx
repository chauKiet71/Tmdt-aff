import { ProductTable } from "@/components/admin/ProductTable";
import { readCatalog } from "@/lib/destry/catalog-store";
import { readClicks } from "@/lib/destry/click-log";
import { byProduct } from "@/lib/destry/click-report";
import { requireAdmin } from "@/lib/destry/session";

export default async function ProductsRoute() {
  await requireAdmin();
  const [{ categories, products }, { clicks }] = await Promise.all([readCatalog(), readClicks()]);
  return <ProductTable categories={categories} products={products} clicks={Object.fromEntries(byProduct(clicks).map(({ product, count }) => [product, count]))} />;
}
