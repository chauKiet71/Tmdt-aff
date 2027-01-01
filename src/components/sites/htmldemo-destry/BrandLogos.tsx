import Image from "next/image";
import { asset } from "./data";
import { LoopCarousel } from "./LoopCarousel";
import { reveal } from "./reveal-props";

const OPTIONS = {
  speed: 750,
  slidesPerView: 2,
  spaceBetween: 20,
  breakpoints: {
    480: { slidesPerView: 3, spaceBetween: 30 },
    768: { slidesPerView: 4, spaceBetween: 30 },
    992: { slidesPerView: 5, spaceBetween: 30 },
  },
};

export function BrandLogos() {
  return (
    <section className="section">
      <div className="container">
        <LoopCarousel
          className="brand-logo-carousel"
          slideClassName="single-brand-logo"
          maxVisible={5}
          options={OPTIONS}
          slides={[1, 2, 3, 4, 5].map((n) => ({
            content: <Image src={asset(`brand-logo/${n}`)} alt={`Logo thương hiệu ${n}`} width={132} height={84} unoptimized />,
            props: reveal("up", 200 + n * 100),
          }))}
        />
      </div>
    </section>
  );
}
