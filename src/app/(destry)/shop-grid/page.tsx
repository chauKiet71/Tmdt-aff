import { Suspense } from "react";
import { Breadcrumb } from "@/components/sites/htmldemo-destry/Breadcrumb";
import { ShopGrid, ShopGridFromAddress } from "@/components/sites/htmldemo-destry/ShopGrid";
import { pageMeta } from "@/lib/destry/page-meta";

export const generateMetadata = () => pageMeta({ title: "Cửa hàng", description: "Đồ thời trang nữ, làm đẹp, túi, phụ kiện và đồ mẹ & bé đang bán chạy, kèm giá và ảnh thật.", path: "/shop-grid" });

export default function ShopGridRoute() {
  return (
    <>
      <Breadcrumb title="Cửa hàng" />
      <Suspense fallback={<ShopGrid />}>
        <ShopGridFromAddress />
      </Suspense>
    </>
  );
}
