import Image from "next/image";
import { asset, page } from "./data";
import { LoopCarousel } from "./LoopCarousel";
import { SiteLink } from "./SiteLink";

const SLIDES = [
  { image: "slider/slide-1", title: ["Bộ sưu tập", "nữ mới"], text: "Giảm đến 70% hàng chọn lọc" },
  { image: "slider/slide-1-2", title: ["Thời trang", "xu hướng"], text: "Giảm đến 40% hàng chọn lọc" },
];

export function HeroSlider() {
  return (
    <LoopCarousel
      className="hero-slider"
      slideClassName="hero-slide-item"
      options={{ speed: 1150, spaceBetween: 30, effect: "fade" }}
      navClass={{ prev: "home-slider-prev", next: "home-slider-next" }}
      pagination
      slides={SLIDES.map(({ image, title, text }) => ({
        content: (
          <>
            <Image className="hero-slide-bg" src={asset(image)} alt="" width={1920} height={753} unoptimized loading="eager" />
            <div className="container">
              <div className="hero-slide-content">
                <h2 className="title">{title[0]}<br />{title[1]}</h2>
                <p>{text}</p>
                <SiteLink href={page("shop-grid")} className="btn btn-primary btn-hover-dark">Mua ngay</SiteLink>
              </div>
            </div>
          </>
        ),
      }))}
    />
  );
}
