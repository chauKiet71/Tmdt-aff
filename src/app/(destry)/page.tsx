import { DailyDeals } from "@/components/sites/htmldemo-destry/DailyDeals";
import { HeroSlider } from "@/components/sites/htmldemo-destry/HeroSlider";
import { homePicks } from "@/components/sites/htmldemo-destry/home-picks";
import { ProductLists } from "@/components/sites/htmldemo-destry/ProductLists";
import { ProductTabs } from "@/components/sites/htmldemo-destry/ProductTabs";
import {
  CategoryBanners,
  Features,
  OfferBanners,
  SummerBanner,
} from "@/components/sites/htmldemo-destry/Promos";
import { newsPhotoSrc } from "@/components/sites/htmldemo-destry/blog";
import { JsonLd } from "@/components/sites/htmldemo-destry/JsonLd";
import { getCatalog } from "@/lib/destry/catalog-store";
import { pageMeta, siteData } from "@/lib/destry/page-meta";
import { readSite } from "@/lib/destry/site-store";

export async function generateMetadata() {
  const { description, image } = await readSite();
  return pageMeta({ description, path: "/", image: image && { url: newsPhotoSrc(image), width: image.width, height: image.height, alt: image.alt } });
}

export default async function Home() {
  const catalog = await getCatalog();
  const { newArrivals, bestSellers, newDeals, bestDeals, productLists } = homePicks(catalog);
  const site = await readSite();
  const hasProducts = catalog.products.length > 0;
  return (
    <>
      <JsonLd data={await siteData()} />
      <h1 className="sr-only">{[site.name, site.tagline].filter(Boolean).join(" - ")}</h1>
      <HeroSlider />
      <CategoryBanners />
      <Features />
      {hasProducts && <ProductTabs newArrivals={newArrivals} bestSellers={bestSellers} />}
      <SummerBanner />
      {hasProducts && <DailyDeals newDeals={newDeals} bestDeals={bestDeals} />}
      <OfferBanners />
      {hasProducts && <ProductLists productLists={productLists} />}
    </>
  );
}
