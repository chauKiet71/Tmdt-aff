import type { Product } from "@/types/destry";
import { discountOf } from "./catalog";
import { toPrice } from "./money";
import { ARROW, BURST, SPARKS } from "./sale-shapes";

/** Discount, old price, new price and savings over the bottom of a product's photo. Only on products with an old price. */
export function SaleSticker({ product: { price, oldPrice = 0 } }: { product: Pick<Product, "price" | "oldPrice"> }) {
  const discount = discountOf({ price, oldPrice });
  if (discount === 0) return null;
  const saved = toPrice(oldPrice - price);
  return (
    <div className="sale-sticker" role="img" aria-label={`Giảm giá ${discount}%, tiết kiệm ${saved}`}>
      <svg className="sale-burst" viewBox="0 0 272 160" aria-hidden="true">
        <path className="burst" d={BURST} />
        <g className="burst-text" transform="rotate(-6 102 62)">
          <text x="102" y="46" fontSize="20">GIẢM GIÁ</text>
          <text className="percent" x="102" y="94" fontSize="54">{discount}%</text>
        </g>
        <path className="sparks" d={SPARKS} />
        <path className="arrow" d={ARROW} />
      </svg>
      <del className="sale-old">{toPrice(oldPrice)}</del>
      <div className={`sale-bar ${price >= 1_000_000 ? "long" : ""}`}>
        <strong>{toPrice(price)}</strong>
        <span>Tiết kiệm <b>{saved}</b></span>
      </div>
    </div>
  );
}
