"use client";

import { X } from "lucide-react";
import { useState, useTransition } from "react";
import { changeProducts, type BulkChange } from "@/app/admin/actions";
import { toPrice } from "@/components/sites/htmldemo-destry/money";
import { MAX_DISCOUNT, pricesAt } from "@/lib/destry/product-input";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types/destry";
import { GroupOptions } from "./GroupOptions";
import { attempt } from "./quick-edit";
import { button, input } from "./styles";
import { Dialog, ErrorNote, Field } from "./ui";

interface BulkBarProps {
  categories: Category[];
  products: Product[];
  onClear: () => void;
  onDone: (message: string) => void;
  onError: (message: string) => void;
}

const TITLES = { group: "Chuyển sang nhóm khác", discount: "Đặt mức giảm giá", delete: "Xóa các sản phẩm đã chọn?" };
const action = "h-10 shrink-0 cursor-pointer rounded px-3 font-medium whitespace-nowrap transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-[#ff6b6b] disabled:opacity-50";

/** What can be done to all chosen products at once. */
export function BulkBar({ categories, products, onClear, onDone, onError }: BulkBarProps) {
  const [open, setOpen] = useState<keyof typeof TITLES | null>(null);
  const [group, setGroup] = useState("");
  const [percentText, setPercentText] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const count = `${products.length} sản phẩm`;

  const close = () => {
    setOpen(null);
    setError("");
  };
  const apply = (change: BulkChange, done: string) =>
    start(async () => {
      const result = await attempt(changeProducts(products.map(({ id }) => id), change));
      if (!result.ok) return open ? setError(result.message) : onError(result.message);
      close();
      onDone(done);
    });

  const percent = /^\d{1,2}$/.test(percentText.trim()) ? Number(percentText) : 0;
  const allowed = percent >= 1 && percent <= MAX_DISCOUNT;
  const [example] = products;
  const preview = allowed && example ? pricesAt(percent, example) : null;
  const onSale = products.filter(({ oldPrice }) => oldPrice).length;

  return (
    <>
      <div role="toolbar" aria-label="Sửa các sản phẩm đã chọn" className="sticky bottom-3 z-10 mx-auto mt-4 flex w-fit max-w-full items-center gap-1 max-sm:flex-wrap max-sm:justify-center rounded-lg bg-[#1b1c1f] p-1.5 text-sm text-white shadow-xl">
        <span className="px-3 font-semibold whitespace-nowrap">Đã chọn {products.length}</span>
        <button type="button" className={action} onClick={() => setOpen("discount")}>Giảm giá</button>
        <button type="button" className={action} onClick={() => setOpen("group")}>Chuyển nhóm</button>
        <button type="button" className={action} disabled={pending} onClick={() => apply({ kind: "hidden", hidden: true }, `Đã ẩn ${count} khỏi cửa hàng.`)}>Ẩn</button>
        <button type="button" className={action} disabled={pending} onClick={() => apply({ kind: "hidden", hidden: false }, `Đã hiện ${count} trên cửa hàng.`)}>Hiện</button>
        <button type="button" className={cn(action, "text-[#ff9b9b]")} onClick={() => setOpen("delete")}>Xóa</button>
        <button type="button" aria-label="Bỏ chọn" title="Bỏ chọn" className={cn(action, "px-2.5")} onClick={onClear}><X className="size-4" /></button>
      </div>

      <Dialog open={open !== null} title={open ? TITLES[open] : ""} onClose={close}>
        {open === "group" && (
          <form onSubmit={(event) => { event.preventDefault(); apply({ kind: "group", group }, `Đã chuyển nhóm cho ${count}.`); }}>
            <Field label={`Nhóm mới cho ${count}`}>
              {(props) => (
                <select {...props} value={group} onChange={(event) => setGroup(event.target.value)} className={input}>
                  <option value="" disabled>Chọn nhóm</option>
                  <GroupOptions categories={categories} />
                </select>
              )}
            </Field>
            <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className={button("outline")} onClick={close}>Hủy</button>
              <button disabled={pending || !group} className={button()}>{pending ? "Đang lưu..." : "Chuyển nhóm"}</button>
            </div>
          </form>
        )}
        {open === "discount" && (
          <form onSubmit={(event) => { event.preventDefault(); if (allowed) apply({ kind: "discount", percent }, `Đã giảm ${percent}% cho ${count}.`); }}>
            <Field label="Giảm bao nhiêu phần trăm?" error={percentText && !allowed ? `Hãy nhập số từ 1 đến ${MAX_DISCOUNT}.` : undefined} hint={`Tính từ giá gốc; món chưa có giá gốc thì lấy giá bán hiện tại.${onSale > 0 ? ` ${onSale} món đang giảm giá sẽ đổi sang mức mới.` : ""}`}>
              {(props) => <input {...props} autoFocus inputMode="numeric" autoComplete="off" placeholder="20" value={percentText} onChange={(event) => setPercentText(event.target.value)} className={cn(input, "tabular-nums")} />}
            </Field>
            {preview && (
              <p className="mt-4 rounded-md bg-neutral-100 px-3 py-2 text-sm leading-5 text-neutral-700">
                <span className="block truncate">Ví dụ: {example.name}</span>
                <span className="font-semibold text-neutral-900">{toPrice(preview.price)}</span>{preview.oldPrice && <del className="ml-2 text-neutral-500">{toPrice(preview.oldPrice)}</del>}
              </p>
            )}
            <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {onSale > 0 && <button type="button" disabled={pending} className={button("outline", "mr-auto")} onClick={() => apply({ kind: "discount", percent: 0 }, `Đã bỏ giảm giá. ${onSale} món trở về giá gốc.`)}>Bỏ giảm giá</button>}
              <button type="button" className={button("outline")} onClick={close}>Hủy</button>
              <button disabled={pending || !allowed} className={button()}>{pending ? "Đang lưu..." : "Áp dụng"}</button>
            </div>
          </form>
        )}
        {open === "delete" && (
          <>
            <p className="mb-3">{count} sẽ biến mất khỏi cửa hàng. Không thể hoàn tác. Nếu chỉ tạm ngừng bán, hãy dùng “Ẩn”.</p>
            <ErrorNote>{error}</ErrorNote>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" autoFocus className={button("outline")} onClick={close}>Giữ lại</button>
              <button type="button" disabled={pending} className={button("danger")} onClick={() => apply({ kind: "delete" }, `Đã xóa ${count}.`)}>{pending ? "Đang xóa..." : `Xóa ${count}`}</button>
            </div>
          </>
        )}
      </Dialog>
    </>
  );
}
