import type { Product } from "@/types/destry";
import { discountOf } from "./catalog";
import { toPrice } from "./money";

/** Discount, old price, new price and savings over the bottom of a product's photo. Only on products with an old price. */
export function SaleSticker({ product: { price, oldPrice = 0 } }: { product: Pick<Product, "price" | "oldPrice"> }) {
  const discount = discountOf({ price, oldPrice });
  if (discount === 0) return null;
  const saved = toPrice(oldPrice - price);
  return (
    <div className="sale-sticker" role="img" aria-label={`Giảm giá ${discount}%, tiết kiệm ${saved}`}>
      <svg className="sale-burst" viewBox="0 0 272 160" aria-hidden="true">
        <path className="burst" d="M114 5L125 20L144 17L150 29L175 28L168 42L183 49L176 59L197 69L172 76L179 88L158 91L160 106L135 101L124 110L108 106L90 119L79 104L58 108L54 95L29 96L36 82L19 76L28 65L7 55L32 48L28 37L46 33L45 18L69 23L79 12L96 18Z" />
        <g className="burst-text" transform="rotate(-6 102 62)">
          <text x="102" y="46" fontSize="20">GIẢM GIÁ</text>
          <text className="percent" x="102" y="94" fontSize="54">{discount}%</text>
        </g>
        <path className="sparks" d="M207 34L226 24M211 52L234 50M207 69L226 76" />
        <path className="arrow" d="M200 84C222 84 233 94 232 112L244 111L226 138L207 113L218 112C218 102 211 97 196 97Z" />
      </svg>
      <del className="sale-old">{toPrice(oldPrice)}</del>
      <div className={`sale-bar ${price >= 1_000_000 ? "long" : ""}`}>
        <strong>{toPrice(price)}</strong>
        <span>Tiết kiệm <b>{saved}</b></span>
      </div>
    </div>
  );
}
