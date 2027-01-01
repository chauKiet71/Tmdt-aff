import type { Product } from "@/types/destry";
import { Breadcrumb } from "./Breadcrumb";
import { page } from "./data";
import { ProductGallery } from "./ProductGallery";
import { ProductInfoTabs } from "./ProductInfoTabs";
import { ProductSummary } from "./ProductSummary";
import { RelatedProducts } from "./RelatedProducts";

export function ProductPage({ product }: { product: Product }) {
  return (
    <>
      <Breadcrumb title="Chi tiết sản phẩm" plain trail={[{ label: "Cửa hàng", href: page("shop-grid") }]} />
      <section className="section section-margin">
        <div className="container">
          <div className="product-details">
            <ProductGallery product={product} />
            <ProductSummary product={product} place="detail" heading="h1" />
          </div>
          <ProductInfoTabs product={product} />
          <RelatedProducts product={product} />
        </div>
      </section>
    </>
  );
}
