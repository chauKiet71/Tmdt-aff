import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { discountOf, photoSrc } from "@/components/sites/htmldemo-destry/catalog";
import { toPrice } from "@/components/sites/htmldemo-destry/money";
import { cn } from "@/lib/utils";
import type { CatalogData } from "@/types/destry";
import { heading, panel } from "./styles";
import { countView, viewHref, type ViewId } from "./views";

const TILES: { view: ViewId; label: string }[] = [
  { view: "", label: "Tổng sản phẩm" },
  { view: "dang-ban", label: "Đang bán" },
  { view: "giam-gia", label: "Đang giảm giá" },
  { view: "dang-an", label: "Đang ẩn" },
];

const TODO: { view: ViewId; label: string; why: string }[] = [
  { view: "thieu-mo-ta", label: "Chưa có mô tả", why: "Trang chi tiết đang dùng câu giới thiệu có sẵn." },
  { view: "it-anh", label: "Có ít hơn 3 ảnh", why: "Khách khó hình dung sản phẩm." },
];

const link = "transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545]";

export function Overview({ categories, products }: CatalogData) {
  const byCategory = categories
    .map(({ id, label, groups }) => {
      const own = products.filter(({ group }) => groups.some((other) => other.id === group));
      return { id, label, count: own.length, sold: own.reduce((sum, { sold }) => sum + sold, 0) };
    })
    .toSorted((a, b) => b.sold - a.sold);
  const most = Math.max(1, ...byCategory.map(({ sold }) => sold));
  const top = products.toSorted((a, b) => b.sold - a.sold).slice(0, 6);
  const todo = TODO.map((entry) => ({ ...entry, count: countView(products, entry.view) })).filter(({ count }) => count > 0);

  return (
    <>
      <h1 className={cn(heading, "mb-5 text-2xl")}>Tổng quan</h1>
      <ul className={cn(panel, "mb-5 grid grid-cols-2 overflow-hidden lg:grid-cols-4")}>
        {TILES.map(({ view, label }, i) => (
          <li key={label} className={cn("border-neutral-200", i % 2 === 1 && "border-l", i > 1 && "max-lg:border-t", i === 2 && "lg:border-l")}>
            <Link href={viewHref(view)} className={cn(link, "block px-5 py-4")}>
              <span className="text-sm text-neutral-600">{label}</span>
              <strong className="mt-1 block text-3xl leading-9 font-semibold text-neutral-900">{countView(products, view)}</strong>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className={cn(panel, "overflow-hidden")} aria-labelledby="by-category">
          <h2 id="by-category" className={cn(heading, "px-5 pt-4 text-base")}>Đã bán theo danh mục</h2>
          <ul className="py-3">
            {byCategory.map(({ id, label, count, sold }) => (
              <li key={id}>
                <Link href={`/admin/products?nhom=${id}`} title={`${label}: đã bán ${sold.toLocaleString("vi-VN")}, ${count} sản phẩm`} className={cn(link, "block px-5 py-2")}>
                  <span className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-neutral-800">{label} <span className="text-neutral-500">· {count} sản phẩm</span></span>
                    <span className="font-medium text-neutral-900 tabular-nums">{sold.toLocaleString("vi-VN")}</span>
                  </span>
                  <span className="mt-1.5 block h-2">
                    <span className="block h-full rounded-r-[4px] bg-[#3f5b8c]" style={{ width: `${(sold / most) * 100}%` }} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-5">
          {todo.length > 0 && (
            <section className={cn(panel, "overflow-hidden")} aria-labelledby="todo">
              <h2 id="todo" className={cn(heading, "px-5 pt-4 pb-2 text-base")}>Nên bổ sung</h2>
              <ul className="divide-y divide-neutral-100">
                {todo.map(({ view, label, why, count }) => (
                  <li key={view}>
                    <Link href={viewHref(view)} className={cn(link, "flex items-center gap-4 px-5 py-3")}>
                      <span className="min-w-0 flex-1 text-[15px] leading-5 text-neutral-900">{label}<span className="mt-0.5 block text-[13px] text-neutral-500">{why}</span></span>
                      <span className="text-sm font-medium whitespace-nowrap text-neutral-700">{count} sản phẩm</span>
                      <ChevronRight className="size-4 text-neutral-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className={cn(panel, "overflow-hidden")} aria-labelledby="top">
            <h2 id="top" className={cn(heading, "px-5 pt-4 pb-2 text-base")}>Bán chạy nhất</h2>
            <ul className="divide-y divide-neutral-100">
              {top.map((product) => (
                <li key={product.id}>
                  <Link href={`/admin/products?sp=${product.id}`} className={cn(link, "flex items-center gap-3 px-5 py-2.5")}>
                    <Image src={photoSrc(product.photos[0], "small-product")} alt="" width={40} height={40} unoptimized className="size-10 shrink-0 rounded border border-neutral-200 object-cover" />
                    <span className="min-w-0 flex-1 truncate text-[15px] text-neutral-900">{product.name}</span>
                    <span className="text-right text-[13px] leading-5 whitespace-nowrap text-neutral-500 tabular-nums">
                      <span className="block font-medium text-neutral-900">{toPrice(product.price)}{discountOf(product) > 0 && <span className="ml-1.5 text-[#c22121]">-{discountOf(product)}%</span>}</span>
                      Đã bán {product.sold.toLocaleString("vi-VN")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
