import { ProductTable } from "@/components/admin/ProductTable";
import { readCatalog } from "@/lib/destry/catalog-store";
import { requireAdmin } from "@/lib/destry/session";

export default async function ProductsRoute() {
  await requireAdmin();
  const { categories, products } = await readCatalog();
  return <ProductTable categories={categories} products={products} />;
}
