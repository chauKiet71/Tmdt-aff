import Image from "next/image";
import type { ReactNode } from "react";
import { getCatalog } from "@/lib/destry/catalog-store";
import { categoryHref } from "./catalog";
import { asset, page } from "./data";
import { reveal } from "./reveal-props";
import { SiteLink } from "./SiteLink";

interface BannerProps {
  image: string;
  href?: string;
  width: number;
  height: number;
  alt: string;
  children?: ReactNode;
}

function Banner({ image, href = page("shop-grid"), width, height, alt, children }: BannerProps) {
  return (
    <div className="banner">
      <SiteLink className="banner-image" href={href}>
        <Image src={asset(image)} alt={alt} width={width} height={height} unoptimized />
      </SiteLink>
      {children && <div className="small-banner-content">{children}</div>}
    </div>
  );
}

const CATEGORIES = [
  { id: "beauty", image: "category-beauty", title: ["Làm đẹp", "mỗi ngày"], delay: 300 },
  { id: "bags", image: "banner-2", title: ["Túi xách", "tiện dụng"], delay: 500 },
  { id: "clothing", image: "category-clothing", title: ["Giữ ấm", "mùa đông"], delay: 700 },
];

export async function CategoryBanners() {
  const { findListing } = await getCatalog();
  // A banner goes when its category is deleted or has no products left.
  const banners = CATEGORIES.flatMap((banner) => {
    const category = findListing(banner.id);
    return category ? [{ ...banner, label: category.label }] : [];
  });
  if (banners.length === 0) return null;
  return (
    <section className="section section-margin">
      <div className="container category-banners">
        {banners.map(({ id, label, image, title, delay }) => (
          <div key={id} {...reveal("up", delay)}>
            <Banner image={`banner/${image}`} href={categoryHref(id)} width={370} height={240} alt={label}>
              <h4 className="sub-title">{label}</h4>
              <h3 className="title">{title[0]} <br />{title[1]}</h3>
              <SiteLink href={categoryHref(id)} className="btn btn-sm btn-dark">Mua ngay</SiteLink>
            </Banner>
          </div>
        ))}
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: 2, title: "Miễn phí giao hàng", text: "Áp dụng cho mọi đơn hàng" },
  { icon: 3, title: "Hỗ trợ 24/7", text: "Hỗ trợ suốt 24 giờ mỗi ngày" },
  { icon: 4, title: "Hoàn tiền", text: "Đảm bảo hoàn tiền trong 5 ngày" },
  { icon: 1, title: "Giảm giá đơn hàng", text: "Cho đơn trên 3.750.000đ" },
];

export function Features() {
  return (
    <section className="section">
      <div className="container features">
        {FEATURES.map(({ icon, title, text }, i) => (
          <div key={title} {...reveal("up", 300 + i * 200)}>
            <div className="feature">
              <div className="icon">
                <Image src={asset(`icons/feature-icon-${icon}`)} alt="" width={59} height={52} unoptimized />
              </div>
              <div className="content">
                <h5 className="title">{title}</h5>
                <p>{text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SummerBanner() {
  return (
    <section className="section">
      <div className="container">
        <div {...reveal("up", 300)}>
          <div className="summer-banner">
            <Banner image="banner/big-banner-blank" width={1170} height={250} alt="Ưu đãi mùa hè" />
            <div className="summer-banner-text">
              <h3>Ưu đãi mùa hè</h3>
              <p>Đủ mọi mẫu thời trang</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const OFFERS = [
  { image: 4, discount: "50%", title: "Trang phục nữ", from: "right" },
  { image: 5, discount: "40%", title: "Toàn shop", from: "left" },
] as const;

export function OfferBanners() {
  return (
    <section className="section overflow-clip">
      <div className="container offer-banners">
        {OFFERS.map(({ image, discount, title, from }) => (
          <div key={title} {...reveal(from, 300)}>
            <Banner image={`banner/banner-${image}`} width={570} height={300} alt={title}>
              <h4 className="sub-title">Giảm đến <span>{discount}</span></h4>
              <h3 className="title">{title}</h3>
              <SiteLink href={page("shop-grid")} className="btn btn-sm btn-primary btn-hover-dark">Mua ngay</SiteLink>
            </Banner>
          </div>
        ))}
      </div>
    </section>
  );
}
