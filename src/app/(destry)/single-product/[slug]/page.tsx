import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { discountOf, photoSrc, productHref, SHARE_PHOTO, sharePhotoSrc } from "@/components/sites/htmldemo-destry/catalog";
import { JsonLd } from "@/components/sites/htmldemo-destry/JsonLd";
import { toPrice } from "@/components/sites/htmldemo-destry/money";
import { ProductPage } from "@/components/sites/htmldemo-destry/ProductPage";
import { getCatalog } from "@/lib/destry/catalog-store";
import { pageMeta, productData } from "@/lib/destry/page-meta";
import type { Product } from "@/types/destry";

interface Props {
  params: Promise<{ slug: string }>;
}

/** The start of the description, or the price and category when there is none. */
const describe = (product: Product, summary: string) =>
  product.description?.replace(/\s+/g, " ").slice(0, 155) ?? `${summary} Giá ${toPrice(product.price)}. Xem ảnh thật và sản phẩm cùng loại.`;

/** Products added in the admin after the build get their page on the first visit. */
export const generateStaticParams = async () => (await getCatalog()).products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { findProduct, summaryOf } = await getCatalog();
  const product = findProduct(slug);
  if (!product) return {};
  const description = describe(product, summaryOf(product));
  const photo = discountOf(product) > 0 ? { url: sharePhotoSrc(product), ...SHARE_PHOTO } : { url: photoSrc(product.photos[0], "large-size"), width: 800, height: 800 };
  return pageMeta({ title: product.name, description, path: productHref(product), image: { ...photo, alt: product.name } });
}

export default async function ProductRoute({ params }: Props) {
  const { slug } = await params;
  const { findProduct, summaryOf } = await getCatalog();
  const product = findProduct(slug);
  if (!product) notFound();
  return (
    <>
      <JsonLd data={await productData(product, product.description ?? summaryOf(product))} />
      <ProductPage key={slug} product={product} />
    </>
  );
}
