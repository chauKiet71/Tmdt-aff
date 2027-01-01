"use client";

import { LoopCarousel } from "./LoopCarousel";
import { Overlay } from "./Overlay";
import { ProductPhoto } from "./ProductPhoto";
import { SaleSticker } from "./SaleSticker";
import { ProductSummary } from "./ProductSummary";
import { useStore } from "./store";

export function QuickView() {
  const { quickViewProduct: product, quickViewOpen, closeQuickView } = useStore();
  return (
    <Overlay open={quickViewOpen} onClose={closeQuickView} label="Xem nhanh" className="quick-view">
      {product && (
        <div key={product.id} className="modal-content">
          <button type="button" className="close" aria-label="Đóng xem nhanh" onClick={closeQuickView}>×</button>
          {product.photos.length > 1 ? (
            <LoopCarousel
              className="modal-product-carousel"
              slides={product.photos.map((image, i) => ({ content: <><ProductPhoto image={image} alt={`${product.name}, ảnh ${i + 1}`} />{i === 0 && <SaleSticker product={product} />}</> }))}
              navClass={{ prev: "modal-prev", next: "modal-next" }}
            />
          ) : (
            <div className="modal-product-carousel"><div className="only-photo"><ProductPhoto image={product.photos[0]} alt={product.name} /><SaleSticker product={product} /></div></div>
          )}
          <div className="product-summery-wrap">
            <ProductSummary product={product} place="quick" />
          </div>
        </div>
      )}
    </Overlay>
  );
}
