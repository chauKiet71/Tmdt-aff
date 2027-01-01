import { notFound } from "next/navigation";
import { ProductPage } from "@/components/sites/htmldemo-destry/ProductPage";
import { productHref } from "@/components/sites/htmldemo-destry/catalog";
import { getCatalog } from "@/lib/destry/catalog-store";

/** The same product has its own page, and that is the one search engines should keep. */
export async function generateMetadata() {
  const [product] = (await getCatalog()).products;
  return product ? { title: product.name, alternates: { canonical: productHref(product) } } : {};
}

export default async function SampleProductRoute() {
  const [product] = (await getCatalog()).products;
  if (!product) notFound();
  return <ProductPage product={product} />;
}
