"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { DealProduct } from "@/types/destry";
import { categoryHref, photoSrc, productHref } from "./catalog";
import { useCatalog } from "./CatalogProvider";
import type { HomePicks } from "./home-picks";
import { LoopCarousel } from "./LoopCarousel";
import { BuyNow, Price, Sold } from "./ProductParts";
import { SaleSticker } from "./SaleSticker";
import { reveal } from "./reveal-props";
import { panelForTab, TabNav } from "./TabNav";
import { SiteLink } from "./SiteLink";

const OPTIONS = { slidesPerView: 1, breakpoints: { 768: { slidesPerView: 2 } } };

function Countdown({ endsAt }: { endsAt: string }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const end = new Date(endsAt).getTime();
    const timer = setInterval(() => setSeconds(Math.max(0, Math.floor((end - Date.now()) / 1000))), 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  const parts = [
    ["Ngày", Math.floor(seconds / 86400)],
    ["Giờ", Math.floor(seconds / 3600) % 24],
    ["Phút", Math.floor(seconds / 60) % 60],
    ["Giây", seconds % 60],
  ] as const;
  return (
    <div className="countdown-wrapper">
      {parts.map(([label, value]) => (
        <div key={label} className="single-countdown">
          <span className="single-countdown_time">{String(value).padStart(2, "0")}</span>
          <span className="single-countdown_text">{label}</span>
        </div>
      ))}
    </div>
  );
}

function DealCard({ deal }: { deal: DealProduct }) {
  const href = productHref(deal);
  const category = useCatalog().categoryOf(deal);
  return (
    <div className="product single-deal-product product-border-left">
      <div className="thumb">
        <SiteLink href={href} className="image">
          <Image src={photoSrc(deal.photos[0], "medium-size")} alt={deal.name} width={270} height={270} unoptimized />
        </SiteLink>
        <SaleSticker product={deal} />
      </div>
      <div className="content">
        <p className="inner-desc">Nhanh tay! Chỉ còn:</p>
        <Countdown endsAt={deal.endsAt} />
        <h4 className="sub-title"><SiteLink href={categoryHref(category.id)}>{category.label}</SiteLink></h4>
        <h5 className="title"><SiteLink href={href}>{deal.name}</SiteLink></h5>
        <Sold product={deal} />
        <Price price={deal.price} oldPrice={deal.oldPrice} />
        <BuyNow product={deal} />
      </div>
    </div>
  );
}

export function DailyDeals({ newDeals, bestDeals }: Pick<HomePicks, "newDeals" | "bestDeals">) {
  const [tab, setTab] = useState(0);
  const panels = [
    newDeals.map((deal, i) => ({
      content: <DealCard deal={deal} />,
      props: i < 2 ? reveal(i === 0 ? "right" : "left", 600) : undefined,
    })),
    bestDeals.map((deal) => ({ content: <DealCard deal={deal} /> })),
  ];
  return (
    <section className="section section-padding overflow-clip">
      <div className="container">
        <div className="section-title-produt-tab-wrapper">
          <div className="section-title" {...reveal("right", 300)}>
            <h2 className="title">Ưu đãi mỗi ngày</h2>
          </div>
          <TabNav id="deals" active={tab} onChange={setTab} />
        </div>
        {panels.map((slides, i) => (
          <div key={i} id={`deals-${i}`} role="tabpanel" className="tab-pane" hidden={panelForTab(tab) !== i}>
            <LoopCarousel
              className="product-deal-carousel"
              slideClassName="product-wrapper"
              slides={slides}
              maxVisible={2}
              options={OPTIONS}
              navClass={{ prev: "swiper-product-deal-prev", next: "swiper-product-deal-next" }}
              pagination
            />
          </div>
        ))}
      </div>
    </section>
  );
}
