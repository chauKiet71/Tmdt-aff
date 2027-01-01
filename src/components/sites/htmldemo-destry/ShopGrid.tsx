"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import type { Product } from "@/types/destry";
import { categoryHref, productHref, type CategoryListing, type Listing } from "./catalog";
import { useCatalog } from "./CatalogProvider";
import { page } from "./data";
import { FaIcon } from "./icons";
import { NiceSelect } from "./NiceSelect";
import { Pagination } from "./Pagination";
import { ProductCard } from "./ProductParts";
import { reveal } from "./reveal-props";

const PAGE_SIZES = ["24", "12", "15", "30"];

const SORTS: { value: string; label: string; compare?: (a: Product, b: Product) => number }[] = [
  { value: "popularity", label: "Bán chạy nhất" },
  { value: "price-up", label: "Giá tăng dần", compare: (a, b) => a.price - b.price },
  { value: "price-down", label: "Giá giảm dần", compare: (a, b) => b.price - a.price },
];
const ALL = "all";

/** Every category, and the groups of the one that is open. */
const categoryOptions = (categories: CategoryListing[], open?: Listing) => [
  { value: ALL, label: "Tất cả danh mục" },
  ...categories.flatMap((category) => {
    const isOpen = open === category || category.groups.some((group) => group === open);
    return [
      { value: category.id, label: category.label },
      ...(isOpen ? category.groups.map(({ id, label }) => ({ value: id, label: `– ${label}` })) : []),
    ];
  }),
];

/** Reads the category or group from the address, so the menu, banners and product cards can link to it. */
export function ShopGridFromAddress() {
  const { findListing } = useCatalog();
  return <ShopGrid listing={findListing(useSearchParams().get("danh-muc"))} />;
}

export function ShopGrid({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const { products, categories, findListing } = useCatalog();
  const top = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<"grid_4" | "grid_list">("grid_4");
  const [pageSize, setPageSize] = useState("12");
  const [sort, setSort] = useState("popularity");
  const [opened, setOpened] = useState({ listing, page: 1 });

  const size = Number(pageSize);
  const listed = listing?.products ?? products;
  const pages = Math.max(1, Math.ceil(listed.length / size));
  // The menu can switch to another category while a later page is open; that one starts at its first page.
  const current = opened.listing === listing ? opened.page : 1;
  const setCurrent = (target: number) => setOpened({ listing, page: target });
  const start = (current - 1) * size;
  const compare = SORTS.find(({ value }) => value === sort)?.compare;
  const visible = (compare ? listed.toSorted(compare) : listed).slice(start, start + size);

  const goTo = (target: number) => {
    setCurrent(target);
    top.current?.scrollIntoView();
  };
  const showCategory = (value: string) => {
    const chosen = findListing(value);
    router.replace(chosen ? categoryHref(chosen.id) : page("shop-grid"), { scroll: false });
  };
  const sizeSelect = (label: string, suffix: string) => (
    <div className="shop-short-by">
      <NiceSelect
        label={label}
        value={pageSize}
        options={PAGE_SIZES.map((value) => ({ value, label: `Hiện ${value}${suffix}` }))}
        onChange={(value) => { setPageSize(value); setCurrent(1); }}
      />
    </div>
  );

  return (
    <section className="section section-margin">
      <div className="container">
        <div ref={top} className="shop_toolbar_wrapper shop-toolbar-top">
          <div className="shop-top-show" role="status">
            <span>{visible.length === 0 ? "Chưa có sản phẩm nào" : `Hiển thị ${start + 1}–${start + visible.length} trên ${listed.length} sản phẩm`}</span>
          </div>
          <div className="shop-top-bar-right">
            <div className="shop-short-by shop-category">
              <NiceSelect label="Danh mục" value={listing?.id ?? ALL} options={categoryOptions(categories, listing)} onChange={showCategory} />
            </div>
            {sizeSelect("Số sản phẩm mỗi trang", "")}
            <div className="shop-short-by">
              <NiceSelect label="Sắp xếp sản phẩm" value={sort} options={SORTS} onChange={(value) => { setSort(value); setCurrent(1); }} />
            </div>
            <div className="shop_toolbar_btn">
              <button type="button" className={view === "grid_4" ? "active" : ""} title="Dạng lưới" aria-label="Dạng lưới" aria-pressed={view === "grid_4"} onClick={() => setView("grid_4")}><FaIcon name="th" /></button>
              <button type="button" className={view === "grid_list" ? "active" : ""} title="Dạng danh sách" aria-label="Dạng danh sách" aria-pressed={view === "grid_list"} onClick={() => setView("grid_list")}><FaIcon name="th-list" /></button>
            </div>
          </div>
        </div>

        <div key={view} className={`shop_wrapper ${view}`}>
          {visible.map((product, i) => (
            <div key={i} className="product" {...reveal("up", 200 + (i % 4) * 100)}>
              <div key={productHref(product)} className="product-inner">
                <ProductCard product={product} detailed />
              </div>
            </div>
          ))}
        </div>

        <div className="shop_toolbar_wrapper shop-toolbar-bottom">
          {sizeSelect("Số sản phẩm mỗi trang, cuối danh sách", " mỗi trang")}
          <Pagination label="Trang cửa hàng" pages={pages} current={current} onChange={goTo} />
        </div>
      </div>
    </section>
  );
}
