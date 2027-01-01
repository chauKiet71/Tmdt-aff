"use client";

import { useState, type ReactNode } from "react";
import type { Swiper as SwiperInstance, SwiperOptions } from "swiper/types";
import { EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { PeIcon } from "./icons";
import "swiper/css";
import "swiper/css/effect-fade";

export interface CarouselSlide {
  content: ReactNode;
  /** Extra attributes for the slide element, such as reveal(). */
  props?: Record<string, unknown>;
}

interface LoopCarouselProps {
  className: string;
  slideClassName?: string;
  slides: CarouselSlide[];
  /** Largest number of slides visible at once, over all breakpoints. */
  maxVisible?: number;
  options?: SwiperOptions;
  navClass?: { prev: string; next: string };
  pagination?: boolean;
}

/**
 * Endless carousel. Swiper needs about twice as many slides as are visible to
 * loop, so short lists are repeated and the bullets count only the originals.
 */
export function LoopCarousel({ className, slideClassName = "", slides, maxVisible = 1, options, navClass, pagination }: LoopCarouselProps) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [active, setActive] = useState(0);
  const copies = Math.ceil((maxVisible * 2 + 1) / slides.length);
  const repeated = Array.from({ length: copies }, () => slides).flat();

  return (
    <div className={className}>
      <Swiper
        modules={[EffectFade]}
        loop
        observer
        observeParents
        {...options}
        onSwiper={setSwiper}
        onRealIndexChange={(instance) => setActive(instance.realIndex % slides.length)}
      >
        {repeated.map((slide, i) => (
          <SwiperSlide key={i} className={slideClassName} {...slide.props}>
            {slide.content}
          </SwiperSlide>
        ))}
        {pagination && (
          <div className="carousel-pagination">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`bullet ${i === active ? "bullet-active" : ""}`}
                aria-label={`Đến trang trình chiếu ${i + 1}`}
                aria-current={i === active}
                onClick={() => swiper?.slideToLoop(i)}
              />
            ))}
          </div>
        )}
        {navClass && (
          <>
            <button type="button" className={`carousel-nav carousel-next ${navClass.next}`} aria-label="Trang trình chiếu sau" onClick={() => swiper?.slideNext()}>
              <PeIcon name="angle-right" />
            </button>
            <button type="button" className={`carousel-nav carousel-prev ${navClass.prev}`} aria-label="Trang trình chiếu trước" onClick={() => swiper?.slidePrev()}>
              <PeIcon name="angle-left" />
            </button>
          </>
        )}
      </Swiper>
    </div>
  );
}
