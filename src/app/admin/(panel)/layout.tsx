import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { readCatalog } from "@/lib/destry/catalog-store";
import { readNews } from "@/lib/destry/news-store";
import { requireAdmin } from "@/lib/destry/session";

/** Every page below checks the session too: a layout is not rendered again when moving between its pages. */
export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const [{ categories, products }, { articles }] = await Promise.all([readCatalog(), readNews()]);
  return <AdminShell counts={{ products: products.length, categories: categories.length, articles: articles.length }}>{children}</AdminShell>;
}
