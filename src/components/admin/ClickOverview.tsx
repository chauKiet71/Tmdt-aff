import Image from "next/image";
import Link from "next/link";
import { photoSrc, productCode } from "@/components/sites/htmldemo-destry/catalog";
import { byProduct, formatWhen, PERIODS, PLACES, within } from "@/lib/destry/click-report";
import { cn } from "@/lib/utils";
import type { BuyClick, Product } from "@/types/destry";
import { heading, panel } from "./styles";

const link = "transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545]";

interface ClickOverviewProps {
  products: Product[];
  clicks: BuyClick[];
  /** When the clicks were read. */
  now: number;
  /** Id of one of PERIODS. */
  period: string;
}

export function ClickOverview({ products, clicks, now, period }: ClickOverviewProps) {
  const periods = PERIODS.map((entry) => ({ ...entry, clicks: within(clicks, entry.days, now) }));
  const current = periods.find(({ id }) => id === period) ?? periods.find(({ id }) => id === "")!;
  const known = new Map(products.map((product) => [product.id, product]));
  const rows = byProduct(current.clicks);

  return (
    <>
      <h1 className={cn(heading, "text-2xl")}>Lượt bấm mua</h1>
      <p className="mt-1 mb-5 text-[15px] text-neutral-600">Số lần khách bấm “Mua ngay” để sang trang bán hàng. Khách có đặt hàng hay không thì xem ở TikTok Shop.</p>

      <nav aria-label="Khoảng thời gian" className={cn(panel, "mb-5 grid grid-cols-2 overflow-hidden lg:grid-cols-4")}>
        {periods.map(({ id, label, clicks: own }, i) => (
          <Link
            key={label}
            href={id ? `/admin/clicks?ky=${id}` : "/admin/clicks"}
            aria-current={id === current.id ? "true" : undefined}
            className={cn(link, "block border-neutral-200 px-5 py-4", i % 2 === 1 && "border-l", i > 1 && "max-lg:border-t", i === 2 && "lg:border-l", id === current.id && "shadow-[inset_0_-3px_#ff4545]")}
          >
            <span className={cn("text-sm text-neutral-600", id === current.id && "font-semibold text-neutral-900")}>{label}</span>
            <strong className="mt-1 block text-3xl leading-9 font-semibold text-neutral-900 tabular-nums">{own.length.toLocaleString("vi-VN")}</strong>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className={cn(panel, "px-4 py-14 text-center text-neutral-500")}>
          {clicks.length === 0 ? "Chưa có lượt bấm nào. Lượt bấm của bạn khi đang đăng nhập quản trị không được tính." : "Không có lượt bấm nào trong khoảng thời gian này."}
        </p>
      ) : (
        <div className={cn(panel, "overflow-hidden")}>
          <table className="w-full table-fixed text-left text-[15px]">
            <colgroup>
              <col /><col className="w-24 sm:w-28" /><col className="w-44 max-md:hidden" /><col className="w-44 max-md:hidden" />
            </colgroup>
            <thead className="border-b border-neutral-200 text-[13px] text-neutral-600">
              <tr className="h-11">
                <th scope="col" className="px-4 font-medium">Sản phẩm</th>
                <th scope="col" className="px-4 text-right font-medium">Lượt bấm</th>
                <th scope="col" className="px-4 font-medium max-md:hidden">Bấm nhiều nhất ở</th>
                <th scope="col" className="px-4 font-medium max-md:hidden">Lần cuối</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map(({ product: id, count, place, last }) => {
                const product = known.get(id);
                return (
                  <tr key={id}>
                    <td className="p-0">
                      {product ? (
                        <Link href={`/admin/products?sp=${id}`} className={cn(link, "flex items-center gap-3 px-4 py-2.5")}>
                          <Image src={photoSrc(product.photos[0], "small-product")} alt="" width={44} height={44} unoptimized className="size-11 shrink-0 rounded border border-neutral-200 object-cover" />
                          <span className="min-w-0 flex-1">
                            <span title={product.name} className="line-clamp-2 leading-5 font-medium text-neutral-900">{product.name}</span>
                            <span className="block text-[13px] leading-5 text-neutral-500">{productCode(product)}{product.hidden && " · Đang ẩn"}<span className="md:hidden"> · {PLACES[place]} · {formatWhen(last, now)}</span></span>
                          </span>
                        </Link>
                      ) : (
                        <span className="block px-4 py-5 text-neutral-500">Sản phẩm đã xóa (số {id})</span>
                      )}
                    </td>
                    <td className="px-4 text-right font-semibold text-neutral-900 tabular-nums">{count.toLocaleString("vi-VN")}</td>
                    <td className="px-4 text-neutral-700 max-md:hidden">{PLACES[place]}</td>
                    <td className="px-4 text-neutral-700 tabular-nums max-md:hidden">{formatWhen(last, now)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
