"use client";

import Image from "next/image";
import { useState, type KeyboardEvent } from "react";
import type { Swiper as SwiperInstance } from "swiper/types";
import { FreeMode, Thumbs } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Product } from "@/types/destry";
import { photoSrc } from "./catalog";
import { PeIcon } from "./icons";
import { Overlay } from "./Overlay";
import { ProductPhoto } from "./ProductPhoto";
import { SaleSticker } from "./SaleSticker";
import "swiper/css";

const THUMB_BREAKPOINTS = {
  320: { slidesPerView: 2 },
  575: { slidesPerView: 3 },
  767: { slidesPerView: 4 },
  991: { slidesPerView: 3 },
  1200: { slidesPerView: 4 },
};

/** Large photo with a thumbnail strip, enlarged on click. A single photo gets no strip and no arrows. */
export function ProductGallery({ product }: { product: Product }) {
  const { photos } = product;
  const several = photos.length > 1;
  const [main, setMain] = useState<SwiperInstance | null>(null);
  const [thumbs, setThumbs] = useState<SwiperInstance | null>(null);
  const [zoomed, setZoomed] = useState(0);
  const [open, setOpen] = useState(false);

  const step = (by: number) => setZoomed((zoomed + by + photos.length) % photos.length);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  };

  return (
    <div className="product-details-img">
      <Swiper className="single-product-img" modules={[Thumbs]} loop={several} spaceBetween={10} thumbs={{ swiper: thumbs }} onSwiper={setMain}>
        {photos.map((image, i) => (
          <SwiperSlide key={image}>
            <button type="button" aria-label={`Phóng to ảnh ${i + 1}`} onClick={() => { setZoomed(i); setOpen(true); }}>
              <ProductPhoto image={image} alt={`${product.name}, ảnh ${i + 1}`} />
            </button>
            {i === 0 && <SaleSticker product={product} />}
          </SwiperSlide>
        ))}
      </Swiper>
      {several && (
        <Swiper className="single-product-thumb" modules={[FreeMode, Thumbs]} freeMode watchSlidesProgress spaceBetween={10} slidesPerView={4} breakpoints={THUMB_BREAKPOINTS} onSwiper={setThumbs}>
          {photos.map((image, i) => (
            <SwiperSlide key={image}>
              <button type="button" aria-label={`Xem ảnh ${i + 1}`}>
                <Image src={photoSrc(image, "small-product")} alt="" width={200} height={200} unoptimized />
              </button>
            </SwiperSlide>
          ))}
          <button type="button" className="carousel-nav carousel-next gallery-next" aria-label="Ảnh sau" onClick={() => main?.slideNext()}><PeIcon name="angle-right" /></button>
          <button type="button" className="carousel-nav carousel-prev gallery-prev" aria-label="Ảnh trước" onClick={() => main?.slidePrev()}><PeIcon name="angle-left" /></button>
        </Swiper>
      )}

      <Overlay open={open} onClose={() => setOpen(false)} onKeyDown={onKeyDown} label={`${product.name}, ảnh phóng to`} className="lightbox">
        <div className="lightbox-inner">
          <div className="lightbox-bar">
            <span>{zoomed + 1} / {photos.length}</span>
            <button type="button" aria-label="Đóng ảnh" onClick={() => setOpen(false)}><PeIcon name="close" /></button>
          </div>
          {several && <button type="button" className="lightbox-prev" aria-label="Ảnh trước" onClick={() => step(-1)}><PeIcon name="angle-left" /></button>}
          <ProductPhoto image={photos[zoomed]} alt={`${product.name}, ảnh ${zoomed + 1}`} />
          {several && <button type="button" className="lightbox-next" aria-label="Ảnh sau" onClick={() => step(1)}><PeIcon name="angle-right" /></button>}
          <p>{product.name}</p>
        </div>
      </Overlay>
    </div>
  );
}
