"use client";

import type { BuyPlace, Product } from "@/types/destry";
import { productCode } from "./catalog";
import { useCatalog } from "./CatalogProvider";
import { FaIcon } from "./icons";
import { toPrice } from "./money";
import { BuyNow, Sold, WishlistButton } from "./ProductParts";

/** Name, price and buttons, shared by the product page and the quick view. */
export function ProductSummary({ product, place, heading: Heading = "h2" }: { product: Product; place: BuyPlace; heading?: "h1" | "h2" }) {
  const { summaryOf } = useCatalog();
  return (
    <div className="product-summery">
      <Heading className="product-title">{product.name}</Heading>
      <div className="price-box">
        <span className="regular-price">{toPrice(product.price)}</span> {product.oldPrice && <del>{toPrice(product.oldPrice)}</del>}
      </div>
      <Sold product={product} />
      <div className="sku">Mã SP: {productCode(product)}</div>
      <p className="desc-content">{summaryOf(product)}</p>
      <div className="cart-wishlist-btn">
        <BuyNow product={product} place={place} className="btn btn-outline-dark btn-hover-primary" />
        <WishlistButton product={product} />
      </div>
      <ul className="product-delivery-policy">
        <li><FaIcon name="check-square" /><span>Chính sách bảo mật (nội dung mẫu)</span></li>
        <li><FaIcon name="truck" /><span>Chính sách giao hàng (nội dung mẫu)</span></li>
        <li><FaIcon name="refresh" /><span>Chính sách đổi trả (nội dung mẫu)</span></li>
      </ul>
    </div>
  );
}
