"use client";

import { productHref } from "./catalog";
import type { HomePicks } from "./home-picks";
import { LoopCarousel } from "./LoopCarousel";
import { Price, ProductThumb, Sold } from "./ProductParts";
import { reveal } from "./reveal-props";
import { SiteLink } from "./SiteLink";

export function ProductLists({ productLists }: Pick<HomePicks, "productLists">) {
  return (
    <section className="section section-padding">
      <div className="container product-lists">
        {productLists.map(({ title, delay, pages }) => (
          <div key={title} className="product-list" {...reveal("up", delay)}>
            <div className="product-list-title">
              <h2 className="title">{title}</h2>
              <span />
            </div>
            <LoopCarousel
              className="product-list-carousel"
              slideClassName="product-list-wrapper"
              navClass={{ prev: "swiper-product-list-prev", next: "swiper-product-list-next" }}
              slides={pages.map((products) => ({
                content: products.map((product) => (
                  <div key={product.id} className="single-product-list product-hover">
                    <div className="thumb">
                      <ProductThumb product={product} size="small-product" />
                    </div>
                    <div className="content">
                      <h5 className="title"><SiteLink href={productHref(product)}>{product.name}</SiteLink></h5>
                      <Price price={product.price} oldPrice={product.oldPrice} />
                      <Sold product={product} />
                    </div>
                  </div>
                )),
              }))}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
