"use client";

import { useState } from "react";
import type { Product } from "@/types/destry";
import type { HomePicks } from "./home-picks";
import { LoopCarousel } from "./LoopCarousel";
import { ProductCard } from "./ProductParts";
import { reveal } from "./reveal-props";
import { panelForTab, TabNav } from "./TabNav";

export const PRODUCT_CAROUSEL = {
  className: "product-carousel",
  slideClassName: "product-wrapper",
  maxVisible: 4,
  options: {
    slidesPerView: 1,
    breakpoints: { 575: { slidesPerView: 2 }, 992: { slidesPerView: 3 }, 1200: { slidesPerView: 4 } },
  },
  navClass: { prev: "swiper-product-button-prev", next: "swiper-product-button-next" },
  pagination: true,
};

function toSlides(columns: Product[][], animated: boolean) {
  return columns.map((column, col) => ({
    content: column.map((product, row) => (
      <div key={product.id} className="product product-border-left" {...(animated ? reveal("up", 300 + (col + row) * 100) : {})}>
        <ProductCard product={product} />
      </div>
    )),
  }));
}

export function ProductTabs({ newArrivals, bestSellers }: Pick<HomePicks, "newArrivals" | "bestSellers">) {
  const [tab, setTab] = useState(0);
  const panels = [toSlides(newArrivals, true), toSlides(bestSellers, false)];
  return (
    <section className="section section-padding">
      <div className="container">
        <TabNav id="products" active={tab} onChange={setTab} className="title-border-bottom" staggered />
        {panels.map((slides, i) => (
          <div key={i} id={`products-${i}`} role="tabpanel" className="tab-pane" hidden={panelForTab(tab) !== i}>
            <LoopCarousel {...PRODUCT_CAROUSEL} slides={slides} />
          </div>
        ))}
      </div>
    </section>
  );
}
