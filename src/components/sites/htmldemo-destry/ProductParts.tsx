"use client";

import Image from "next/image";
import type { BuyPlace, Product } from "@/types/destry";
import { categoryHref, discountOf, photoSrc, productHref } from "./catalog";
import { useCatalog } from "./CatalogProvider";
import { FaIcon, PeIcon } from "./icons";
import { toPrice } from "./money";
import { useStore } from "./store";
import { SiteLink } from "./SiteLink";

export function Ratings({ value, reviews }: { value: number; reviews: string }) {
  return (
    <span className="ratings">
      <span className="rating-wrap" role="img" aria-label={`${value / 20} trên 5 sao`}>
        <span className="star" style={{ width: `${value}%` }} />
      </span>
      <span className="rating-num">{reviews}</span>
    </span>
  );
}

/** The first 100 products show their TikTok Shop sales here, not those of this shop. */
export function Sold({ product }: { product: Product }) {
  if (product.sold === 0) return null;
  return (
    <span className="ratings">
      <span className="rating-num">Đã bán {product.sold.toLocaleString("vi-VN")}</span>
    </span>
  );
}

export function Price({ price, oldPrice }: { price: number; oldPrice?: number }) {
  return (
    <span className="price">
      <span className="new">{toPrice(price)}</span>
      {oldPrice && <del className="old">{toPrice(oldPrice)}</del>}
    </span>
  );
}

/** Discount in the photo's top left corner, only on products with an old price. */
export function SaleBadge({ product }: { product: Product }) {
  const discount = discountOf(product);
  if (discount === 0) return null;
  return (
    <span className="badges">
      <span className="sale">Sale {discount}%</span>
    </span>
  );
}

export function ProductThumb({ product, size }: { product: Product; size: "medium-size" | "small-product" }) {
  const pixels = size === "medium-size" ? 270 : 100;
  return (
    <SiteLink href={productHref(product)} className="image">
      <Image src={photoSrc(product.photos[0], size)} alt={product.name} width={pixels} height={pixels} unoptimized />
    </SiteLink>
  );
}

interface BuyNowProps {
  product: Product;
  place?: BuyPlace;
  className?: string;
}

/** Leads to the shop that sells the product, and reports the click for the admin's "Lượt bấm mua". */
export function BuyNow({ product, place = "list", className = "btn btn-sm btn-outline-dark btn-hover-primary" }: BuyNowProps) {
  // Sent in the background: the link opens at once, also when the report fails.
  const report = () => navigator.sendBeacon?.(`/admin/buy-now?sp=${product.id}&o=${place}`);
  return (
    // The middle button opens the link too, but is not a click.
    <a className={className} href={product.buyUrl} target="_blank" rel="noopener noreferrer" onClick={report} onAuxClick={(event) => event.button === 1 && report()}>
      Mua ngay
    </a>
  );
}

function useWished(product: Product) {
  const { wishlist, toggleWishlist } = useStore();
  return { wished: wishlist.some(({ id }) => id === product.id), toggleWished: () => toggleWishlist(product) };
}

export function WishlistButton({ product }: { product: Product }) {
  const { wished, toggleWished } = useWished(product);
  return (
    <button type="button" className="btn btn-outline-dark btn-hover-primary" onClick={toggleWished}>
      {wished ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
    </button>
  );
}

interface ProductCardProps {
  product: Product;
  /** Adds the description and buttons that the shop shows in its list view. */
  detailed?: boolean;
}

export function ProductCard({ product, detailed }: ProductCardProps) {
  const { openQuickView } = useStore();
  const { categoryOf, summaryOf } = useCatalog();
  const category = categoryOf(product);
  const { wished, toggleWished } = useWished(product);
  return (
    <>
      <div className="thumb">
        <ProductThumb product={product} size="medium-size" />
        <SaleBadge product={product} />
        <div className="actions">
          <button type="button" className={`action wishlist ${wished ? "active" : ""}`} aria-label="Yêu thích" aria-pressed={wished} onClick={toggleWished}>
            <PeIcon name="like" />
          </button>
          <button type="button" className="action quickview" aria-label="Xem nhanh" onClick={() => openQuickView(product)}>
            <PeIcon name="search" />
          </button>
        </div>
      </div>
      <div className="content">
        <h4 className="sub-title"><SiteLink href={categoryHref(category.id)}>{category.label}</SiteLink></h4>
        <h5 className="title"><SiteLink href={productHref(product)}>{product.name}</SiteLink></h5>
        <Sold product={product} />
        {detailed && <p>{summaryOf(product)}</p>}
        <Price price={product.price} oldPrice={product.oldPrice} />
        {detailed ? (
          <div className="shop-list-btn">
            <button type="button" className={`btn btn-sm btn-outline-dark btn-hover-primary wishlist ${wished ? "active" : ""}`} aria-label="Yêu thích" aria-pressed={wished} onClick={toggleWished}>
              <FaIcon name="heart" />
            </button>
            <BuyNow product={product} />
          </div>
        ) : (
          <BuyNow product={product} />
        )}
      </div>
    </>
  );
}
