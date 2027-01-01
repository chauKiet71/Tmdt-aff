"use client";

import { productHref } from "./catalog";
import { page } from "./data";
import { PeIcon } from "./icons";
import { toPrice } from "./money";
import { ProductThumb } from "./ProductParts";
import { SiteLink } from "./SiteLink";
import { useStore } from "./store";

export function WishlistPage() {
  const { wishlist, toggleWishlist } = useStore();
  if (wishlist.length === 0) {
    return (
      <div className="empty-cart">
        <p>Chưa có sản phẩm yêu thích nào.</p>
        <SiteLink href={page("shop-grid")} className="btn btn-dark btn-hover-primary">Xem sản phẩm</SiteLink>
      </div>
    );
  }

  return (
    <div className="cart-table wishlist-table">
      <table>
        <thead>
          <tr>
            {["Hình ảnh", "Sản phẩm", "Giá", "Tình trạng", "Mua ngay", "Xóa"].map((title) => <th key={title} scope="col">{title}</th>)}
          </tr>
        </thead>
        <tbody>
          {wishlist.map((product) => (
            <tr key={product.id}>
              <td><ProductThumb product={product} size="small-product" /></td>
              <td className="pro-title"><SiteLink href={productHref(product)}>{product.name}</SiteLink></td>
              <td>{toPrice(product.price)}{product.oldPrice && <> <del>{toPrice(product.oldPrice)}</del></>}</td>
              <td className="pro-stock">Còn hàng</td>
              <td className="pro-cart"><a className="btn btn-dark btn-hover-primary" href={product.buyUrl} target="_blank" rel="noopener noreferrer">Mua ngay</a></td>
              <td className="pro-remove"><button type="button" aria-label={`Xóa ${product.name}`} onClick={() => toggleWishlist(product)}><PeIcon name="trash" /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
