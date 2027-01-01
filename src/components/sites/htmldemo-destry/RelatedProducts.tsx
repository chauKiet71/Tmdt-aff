"use client";

import type { Product } from "@/types/destry";
import { useCatalog } from "./CatalogProvider";
import { LoopCarousel } from "./LoopCarousel";
import { PRODUCT_CAROUSEL } from "./ProductTabs";
import { ProductCard } from "./ProductParts";
import { reveal } from "./reveal-props";

export function RelatedProducts({ product }: { product: Product }) {
  const slides = useCatalog().relatedTo(product).map((related) => ({
    content: <div className="product product-border-left"><ProductCard product={related} /></div>,
  }));
  if (slides.length === 0) return null;
  return (
    <div className="related-products" {...reveal("up", 300)}>
      <div className="related-title">
        <h2 className="title">Có thể bạn cũng thích</h2>
      </div>
      <LoopCarousel {...PRODUCT_CAROUSEL} slides={slides} />
    </div>
  );
}
