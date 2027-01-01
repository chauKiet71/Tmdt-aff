"use client";

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { discountOf, photoSrc, productCode, slugify } from "@/components/sites/htmldemo-destry/catalog";
import { toPrice } from "@/components/sites/htmldemo-destry/money";
import { formatAmount } from "@/lib/destry/product-input";
import { cn } from "@/lib/utils";
import type { CatalogData, Product } from "@/types/destry";
import { BulkBar } from "./BulkBar";
import { GroupOptions } from "./GroupOptions";
import { ProductDrawer } from "./ProductDrawer";
import { ProductForm } from "./ProductForm";
import { QuickGroup, QuickStatus, QuickText } from "./quick-edit";
import { button, heading, iconButton, input, panel } from "./styles";
import { Dialog } from "./ui";
import { VIEWS } from "./views";

const PAGE_SIZE = 25;
const NEW = "moi";
/** Clicks on "Mua ngay" by product id. Products without any are left out. */
type Clicks = Record<number, number>;
const SORTS: Record<string, { label: string; compare: (a: Product, b: Product, clicks: Clicks) => number }> = {
  "ban-chay": { label: "Bán chạy nhất", compare: (a, b) => b.sold - a.sold },
  "ban-it": { label: "Bán ít nhất", compare: (a, b) => a.sold - b.sold },
  "bam-nhieu": { label: "Bấm nhiều nhất", compare: (a, b, clicks) => (clicks[b.id] ?? 0) - (clicks[a.id] ?? 0) },
  "bam-it": { label: "Bấm ít nhất", compare: (a, b, clicks) => (clicks[a.id] ?? 0) - (clicks[b.id] ?? 0) },
  "moi": { label: "Mới thêm nhất", compare: (a, b) => b.id - a.id },
  "gia-tang": { label: "Giá tăng dần", compare: (a, b) => a.price - b.price },
  "gia-giam": { label: "Giá giảm dần", compare: (a, b) => b.price - a.price },
};

const checkbox = "size-[18px] cursor-pointer accent-[#212121] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4545]";

export function ProductTable({ categories, products, clicks }: CatalogData & { clicks: Clicks }) {
  const address = useSearchParams();
  const [chosen, setChosen] = useState<ReadonlySet<number>>(new Set());
  const [notice, setNotice] = useState<{ text: string; bad?: boolean } | null>(null);
  /** The product in the drawer that has unsaved changes. It stays there until they are saved or given up. */
  const [unsaved, setUnsaved] = useState<string | null>(null);
  const [added, setAdded] = useState<number | null>(null);

  const search = address.get("tim") ?? "";
  const listing = address.get("nhom") ?? "";
  const view = VIEWS.find(({ id }) => id === address.get("xem")) ?? VIEWS[0];
  const sort = SORTS[address.get("xep") ?? ""] ? address.get("xep")! : "ban-chay";
  const wanted = address.get("sp");
  const shown = unsaved ?? wanted;

  useEffect(() => {
    if (unsaved === null) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  useEffect(() => {
    if (!notice || notice.bad) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  /** The list and the open product are kept in the address, so Back and a reload show the same thing. */
  const go = (changes: Record<string, string>, how: "pushState" | "replaceState" = "replaceState") => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    window.history[how](null, "", next.size > 0 ? `?${next}` : window.location.pathname);
  };
  const filter = (changes: Record<string, string>) => go({ trang: "", ...changes });
  const open = (id: string | number) => {
    setAdded(null);
    go({ sp: String(id) }, "pushState");
  };
  const close = () => go({ sp: "" });

  const places = useMemo(
    () => new Map(categories.flatMap((category) => category.groups.map((group) => [group.id, { group: group.label, category: category.id }]))),
    [categories],
  );
  const words = slugify(search).split("-").filter(Boolean);
  const matching = products.filter((product) => {
    const text = `${slugify(product.name)} ${productCode(product).toLowerCase()}`;
    return (!listing || product.group === listing || places.get(product.group)?.category === listing) && words.every((word) => text.includes(word));
  });
  const found = matching.filter(view.has).toSorted((a, b) => SORTS[sort].compare(a, b, clicks));
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(address.get("trang"))) || 1));
  const visible = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const goTo = (target: number) => {
    go({ trang: String(target) });
    window.scrollTo({ top: 0 });
  };

  /** Only what the current filter shows, so nothing out of sight is changed. */
  const selected = found.filter(({ id }) => chosen.has(id));
  const onPage = visible.filter(({ id }) => chosen.has(id)).length;
  const choose = (list: Product[], on: boolean) => {
    const next = new Set(selected.map(({ id }) => id));
    for (const { id } of list) {
      if (on) next.add(id);
      else next.delete(id);
    }
    setChosen(next);
  };
  const fail = (text: string) => setNotice({ text, bad: true });

  const product = products.find(({ id }) => String(id) === shown);
  const position = found.findIndex(({ id }) => String(id) === shown);
  const step = (by: number) => {
    const target = position >= 0 ? found[position + by] : undefined;
    return target && (() => { setAdded(null); go({ sp: String(target.id) }); });
  };

  const sortable = (label: string, down: string, up: string) => {
    const active = sort === down || sort === up;
    return (
      <th scope="col" aria-sort={active ? (sort === up ? "ascending" : "descending") : undefined} className="px-1 py-1 text-right font-medium">
        <button type="button" onClick={() => filter({ xep: sort === down ? up : down })} className={cn("inline-flex h-9 cursor-pointer items-center gap-1 rounded px-2 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-[#ff4545] [&_svg]:size-3.5", active && "text-neutral-900")}>
          {label}{active && (sort === up ? <ArrowUp /> : <ArrowDown />)}
        </button>
      </th>
    );
  };

  const all = (
    <input
      type="checkbox"
      aria-label="Chọn mọi sản phẩm ở trang này"
      checked={visible.length > 0 && onPage === visible.length}
      ref={(box) => { if (box) box.indeterminate = onPage > 0 && onPage < visible.length; }}
      onChange={(event) => choose(visible, event.target.checked)}
      className={checkbox}
    />
  );

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h1 className={cn(heading, "text-2xl")}>Sản phẩm</h1>
        <button type="button" className={button()} onClick={() => open(NEW)}><Plus /> Thêm sản phẩm</button>
      </div>

      <div role="group" aria-label="Lọc theo tình trạng" className="mb-4 flex gap-5 overflow-x-auto [scrollbar-width:none] shadow-[inset_0_-1px_var(--color-neutral-300)]">
        {VIEWS.map(({ id, label, has }) => (
          <button key={id} type="button" aria-pressed={id === view.id} onClick={() => filter({ xem: id })} className={cn("flex h-11 shrink-0 cursor-pointer items-center gap-2 border-b-2 border-transparent text-[15px] whitespace-nowrap text-neutral-600 hover:text-neutral-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545]", id === view.id && "border-[#ff4545] font-semibold text-neutral-900")}>
            {label}<span className="text-[13px] font-medium text-neutral-500 tabular-nums">{matching.filter(has).length}</span>
          </button>
        ))}
      </div>

      <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_220px_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3.5 left-3 size-4 text-neutral-400" />
          <input type="search" aria-label="Tìm sản phẩm" placeholder="Tìm theo tên hoặc mã SP" defaultValue={search} onChange={(event) => filter({ tim: event.target.value })} className={cn(input, "pl-9")} />
        </div>
        <select aria-label="Danh mục" value={listing} onChange={(event) => filter({ nhom: event.target.value })} className={input}>
          <option value="">Tất cả danh mục</option>
          <GroupOptions categories={categories} whole />
        </select>
        <select aria-label="Sắp xếp" value={sort} onChange={(event) => filter({ xep: event.target.value })} className={input}>
          {Object.entries(SORTS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      <div className="mb-2 flex min-h-8 flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-600">
        {found.length > 0 && <label className="flex h-8 cursor-pointer items-center gap-2 lg:hidden">{all} Chọn cả trang</label>}
        <p role="status">{found.length} sản phẩm</p>
        {onPage === visible.length && selected.length < found.length && visible.length > 0 && (
          <button type="button" onClick={() => choose(found, true)} className="cursor-pointer font-medium text-neutral-900 underline underline-offset-2 hover:text-[#c22121]">Chọn cả {found.length} sản phẩm</button>
        )}
      </div>

      {found.length === 0 ? (
        <p className={cn(panel, "px-4 py-14 text-center text-neutral-500")}>
          {products.length === 0 ? "Cửa hàng chưa có sản phẩm nào. Bấm “Thêm sản phẩm” để bắt đầu." : matching.length > 0 ? `Không có sản phẩm nào ở mục “${view.label}”.` : "Không có sản phẩm nào khớp. Hãy thử từ khóa ngắn hơn hoặc chọn danh mục khác."}
        </p>
      ) : (
        <>
          <div className={cn(panel, "relative overflow-x-auto max-lg:hidden")}>
            <table className="w-full min-w-[1040px] table-fixed text-left text-[15px]">
              <colgroup>
                <col className="w-12" /><col /><col className="w-40" /><col className="w-28" /><col className="w-28" /><col className="w-26" /><col className="w-26" /><col className="w-32" /><col className="w-24" />
              </colgroup>
              <thead className="border-b border-neutral-200 text-[13px] text-neutral-600">
                <tr>
                  <th scope="col" className="pl-4"><span className="flex">{all}</span></th>
                  <th scope="col" className="px-2 font-medium">Sản phẩm</th>
                  <th scope="col" className="px-2 font-medium">Nhóm</th>
                  {sortable("Giá bán", "gia-giam", "gia-tang")}
                  <th scope="col" className="px-3 text-right font-medium">Giá gốc</th>
                  {sortable("Đã bán", "ban-chay", "ban-it")}
                  {sortable("Lượt bấm", "bam-nhieu", "bam-it")}
                  <th scope="col" className="px-3 font-medium">Trạng thái</th>
                  <th scope="col"><span className="sr-only">Thao tác</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {visible.map((item) => {
                  const { id, name, price, oldPrice, sold, hidden, photos } = item;
                  return (
                    <tr key={id} className={cn("align-top [&>td]:py-2", chosen.has(id) ? "bg-[#fff5f5]" : "hover:bg-neutral-50")}>
                      <td className="pl-4"><span className="flex h-11 items-center"><input type="checkbox" aria-label={`Chọn ${name}`} checked={chosen.has(id)} onChange={(event) => choose([item], event.target.checked)} className={checkbox} /></span></td>
                      <td className="px-1">
                        <div className="flex gap-1">
                          <button type="button" aria-label={`Mở chi tiết ${name}`} title="Mở chi tiết" onClick={() => open(id)} className="ml-1 shrink-0 cursor-pointer self-start rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4545]">
                            <Image src={photoSrc(photos[0], "small-product")} alt="" width={44} height={44} unoptimized className={cn("size-11 rounded border border-neutral-200 object-cover", hidden && "opacity-50")} />
                          </button>
                          <div className="min-w-0 flex-1">
                            <QuickText id={id} field="name" label="tên" value={name}><span title={name} className="line-clamp-2 font-medium text-neutral-900">{name}</span></QuickText>
                            <span className="block px-2 text-[13px] leading-4 text-neutral-500">{productCode(item)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-1"><QuickGroup product={item} categories={categories} onError={fail} /></td>
                      <td className="px-1"><QuickText id={id} field="price" label="giá bán" value={formatAmount(price)} numeric><span className="font-semibold text-neutral-900">{toPrice(price)}</span></QuickText></td>
                      <td className="px-1">
                        <QuickText id={id} field="oldPrice" label="giá gốc" value={formatAmount(oldPrice)} numeric>
                          {oldPrice ? <>{toPrice(oldPrice)}{discountOf(item) > 0 && <span className="block text-[13px] leading-4 font-semibold text-[#c22121]">-{discountOf(item)}%</span>}</> : <span className="text-neutral-400">–</span>}
                        </QuickText>
                      </td>
                      <td className="px-1"><QuickText id={id} field="sold" label="số đã bán" value={formatAmount(sold)} numeric>{formatAmount(sold)}</QuickText></td>
                      <td className={cn("px-3 text-right leading-9 tabular-nums", !clicks[id] && "text-neutral-400")}>{formatAmount(clicks[id] ?? 0)}</td>
                      <td className="px-3"><QuickStatus product={item} onError={fail} /></td>
                      <td className="pr-3 text-right"><button type="button" aria-label={`Chi tiết ${name}`} onClick={() => open(id)} className="h-9 cursor-pointer rounded border border-neutral-300 bg-white px-3 text-[13px] font-medium text-neutral-800 hover:border-neutral-800 focus-visible:outline-2 focus-visible:outline-[#ff4545]">Chi tiết</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className={cn(panel, "divide-y divide-neutral-100 overflow-hidden lg:hidden")}>
            {visible.map((item) => (
              <li key={item.id} className={cn("flex items-stretch", chosen.has(item.id) && "bg-[#fff5f5]")}>
                <label className="flex w-12 shrink-0 cursor-pointer items-center justify-center"><input type="checkbox" aria-label={`Chọn ${item.name}`} checked={chosen.has(item.id)} onChange={(event) => choose([item], event.target.checked)} className={checkbox} /></label>
                <button type="button" onClick={() => open(item.id)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-3 pr-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545]">
                  <Image src={photoSrc(item.photos[0], "small-product")} alt="" width={56} height={56} unoptimized className={cn("size-14 shrink-0 rounded border border-neutral-200 object-cover", item.hidden && "opacity-50")} />
                  <span className="min-w-0 flex-1 text-[13px] leading-5 text-neutral-500">
                    <span className="line-clamp-2 text-[15px] font-medium text-neutral-900">{item.name}</span>
                    <span className="block truncate">{item.hidden && <strong className="font-semibold text-neutral-900">Đang ẩn · </strong>}{places.get(item.group)?.group} · đã bán {formatAmount(item.sold)}{clicks[item.id] > 0 && <> · {formatAmount(clicks[item.id])} lượt bấm</>}</span>
                    <span className="block tabular-nums"><span className="text-sm font-semibold text-neutral-900">{toPrice(item.price)}</span>{item.oldPrice && <> <del>{toPrice(item.oldPrice)}</del>{discountOf(item) > 0 && <span className="ml-1 font-semibold text-[#c22121]">-{discountOf(item)}%</span>}</>}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-neutral-400" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {pages > 1 && (
        <nav aria-label="Trang danh sách" className="mt-4 flex items-center justify-center gap-3 text-sm text-neutral-600">
          <button type="button" aria-label="Trang trước" disabled={page === 1} className={iconButton} onClick={() => goTo(page - 1)}><ChevronLeft /></button>
          Trang {page} / {pages}
          <button type="button" aria-label="Trang sau" disabled={page === pages} className={iconButton} onClick={() => goTo(page + 1)}><ChevronRight /></button>
        </nav>
      )}

      {selected.length > 0 && <BulkBar categories={categories} products={selected} onClear={() => setChosen(new Set())} onDone={(text) => { setNotice({ text }); setChosen(new Set()); }} onError={fail} />}

      <div role="status" className="fixed inset-x-4 top-4 z-30 mx-auto w-fit max-w-md">
        {notice && (
          <p className={cn("flex items-center gap-2 rounded-lg py-1 pr-1 pl-4 text-sm text-white shadow-xl", notice.bad ? "bg-[#b32020]" : "bg-[#1c7a3f]")}>
            {notice.text}
            <button type="button" aria-label="Đóng thông báo" onClick={() => setNotice(null)} className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded hover:bg-white/15"><X className="size-4" /></button>
          </p>
        )}
      </div>

      {shown !== null && (
        <ProductDrawer title={shown === NEW ? "Thêm sản phẩm" : "Sửa sản phẩm"} product={product} onPrevious={step(-1)} onNext={step(1)} onClose={close}>
          {product || shown === NEW ? (
            <ProductForm
              key={shown}
              categories={categories}
              product={product}
              added={product !== undefined && product.id === added}
              onDirty={(dirty) => setUnsaved(dirty ? shown : null)}
              onAdded={(id) => { setAdded(id); go({ sp: String(id) }); }}
              onDeleted={() => { setUnsaved(null); close(); }}
            />
          ) : (
            <p className="p-6">{String(added) === shown ? "Đang mở sản phẩm vừa thêm..." : "Không tìm thấy sản phẩm này. Có thể nó đã bị xóa."}</p>
          )}
        </ProductDrawer>
      )}
      <Dialog open={unsaved !== null && unsaved !== wanted} title="Bỏ các thay đổi chưa lưu?" onClose={() => unsaved !== null && unsaved !== wanted && go({ sp: unsaved })}>
        <p className="mb-5">Những gì vừa sửa ở sản phẩm này sẽ mất.</p>
        <div className="flex justify-end gap-2">
          <button type="button" className={button("outline")} onClick={() => setUnsaved(null)}>Bỏ thay đổi</button>
          <button type="button" autoFocus className={button()} onClick={() => go({ sp: unsaved! })}>Sửa tiếp</button>
        </div>
      </Dialog>
    </>
  );
}
