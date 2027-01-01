"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveProduct } from "@/app/admin/actions";
import { discountOf } from "@/components/sites/htmldemo-destry/catalog";
import { formatAmount, MAX_DISCOUNT, parseAmount, pricesAt, type ProductErrors } from "@/lib/destry/product-input";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types/destry";
import { DeleteProduct } from "./DeleteProduct";
import { GroupOptions } from "./GroupOptions";
import { PhotoPicker } from "./PhotoPicker";
import { button, input } from "./styles";
import { ErrorNote, Field } from "./ui";

/** Writes 120000 as 120.000 once the field is left; what is not a number stays as typed. */
const tidy = (text: string) => (Number.isNaN(parseAmount(text)) ? text : formatAmount(parseAmount(text)));

/** Reads 20 and 20%. Empty is no discount; anything that is not a whole number up to the limit is NaN. */
function parsePercent(text: string) {
  const digits = text.replace(/[\s%]/g, "");
  if (!digits) return 0;
  return /^\d{1,2}$/.test(digits) && Number(digits) <= MAX_DISCOUNT ? Number(digits) : NaN;
}

interface ProductFormProps {
  categories: Category[];
  /** Missing for a new product. */
  product?: Product;
  /** This product was added a moment ago. */
  added?: boolean;
  /** Told when there is something unsaved, and when there no longer is. */
  onDirty: (dirty: boolean) => void;
  onAdded: (id: number) => void;
  onDeleted: () => void;
}

export function ProductForm({ categories, product, added, onDirty, onAdded, onDeleted }: ProductFormProps) {
  const [pending, start] = useTransition();
  const [photos, setPhotos] = useState(product?.photos ?? []);
  const [uploading, setUploading] = useState(false);
  const [price, setPrice] = useState(formatAmount(product?.price));
  const [oldPrice, setOldPrice] = useState(formatAmount(product?.oldPrice));
  /** The discount as typed. Null when the price was typed instead: the discount is then worked out from the prices. */
  const [percentText, setPercentText] = useState<string | null>(null);
  const [errors, setErrors] = useState<ProductErrors>({});
  const [failure, setFailure] = useState("");
  const [saved, setSaved] = useState(added ? "Đã thêm sản phẩm vào cửa hàng." : "");
  const [deleting, setDeleting] = useState(false);

  const edited = () => {
    onDirty(true);
    setSaved("");
  };
  const discount = discountOf({ price: parseAmount(price), oldPrice: oldPrice ? parseAmount(oldPrice) : undefined });

  const percent = parsePercent(percentText ?? "");
  const percentError = Number.isNaN(percent) ? `Hãy nhập số nguyên từ 1 đến ${MAX_DISCOUNT}.` : undefined;

  /** The three price fields change each other, so a message about one is out of date once any of them changes. */
  const pricesEdited = () => {
    setErrors((current) => ({ ...current, price: undefined, oldPrice: undefined }));
    setFailure("");
  };
  const changePercent = (text: string) => {
    pricesEdited();
    setPercentText(text);
    const original = parseAmount(oldPrice || price);
    const typed = parsePercent(text);
    if (Number.isNaN(typed) || !(original > 0)) return;
    const prices = pricesAt(typed, { price: original });
    setPrice(formatAmount(prices.price));
    setOldPrice(formatAmount(prices.oldPrice));
  };
  const changeOldPrice = (text: string) => {
    pricesEdited();
    setOldPrice(text);
    const original = parseAmount(text);
    if (percent > 0 && original > 0) setPrice(formatAmount(pricesAt(percent, { price: original }).price));
  };
  const changePrice = (text: string) => {
    pricesEdited();
    setPrice(text);
    setPercentText(null);
  };

  // Called by hand instead of through the form's action, which would empty the fields after every save.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (percentError) return setFailure("Mức giảm giá chưa đúng nên chưa tính được giá bán.");
    if (percent > 0 && !oldPrice) return setErrors({ oldPrice: "Hãy nhập giá gốc để tính giá bán, hoặc xóa mức giảm." });
    const form = new FormData(event.currentTarget);
    for (const photo of photos) form.append("photos", photo);
    start(async () => {
      try {
        const result = await saveProduct(product?.id ?? null, form);
        setErrors(result.ok ? {} : (result.errors ?? {}));
        setFailure(result.ok ? "" : result.message);
        if (!result.ok) return;
        onDirty(false);
        if (product) setSaved(form.get("hidden") ? "Đã lưu. Sản phẩm đang ẩn khỏi cửa hàng." : "Đã lưu. Cửa hàng đã hiện thông tin mới.");
        else onAdded(result.id);
      } catch {
        setFailure("Chưa lưu được vì mất kết nối tới máy chủ. Hãy thử lại.");
      }
    });
  };

  return (
    <form onSubmit={submit} onChange={edited} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="relative grid flex-1 content-start gap-5 overflow-y-auto overscroll-contain p-5 sm:grid-cols-2 sm:px-6">
        <div className="sm:col-span-2">
          <Field label="Tên sản phẩm" error={errors.name}>
            {(props) => <input {...props} name="name" defaultValue={product?.name} maxLength={200} autoComplete="off" className={input} />}
          </Field>
        </div>
        <Field label="Nhóm sản phẩm" error={errors.group}>
          {(props) => (
            <select {...props} name="group" defaultValue={product?.group ?? ""} className={input}>
              <option value="" disabled>Chọn nhóm</option>
              <GroupOptions categories={categories} />
            </select>
          )}
        </Field>
        <Field label="Trạng thái" hint="Khi ẩn, khách không thấy sản phẩm ở đâu cả.">
          {(props) => (
            <select {...props} name="hidden" defaultValue={product?.hidden ? "1" : ""} className={input}>
              <option value="">Đang bán</option>
              <option value="1">Đang ẩn</option>
            </select>
          )}
        </Field>
        <div className="grid gap-5 sm:col-span-2 sm:grid-cols-3">
          <Field label="Giá gốc (đồng)" error={errors.oldPrice} hint="Để trống nếu không giảm giá.">
            {(props) => <input {...props} name="oldPrice" inputMode="numeric" autoComplete="off" value={oldPrice} onChange={(event) => changeOldPrice(event.target.value)} onBlur={() => setOldPrice(tidy(oldPrice))} className={cn(input, "tabular-nums")} />}
          </Field>
          <Field label="Giảm giá (%)" error={percentError} hint={discount > 0 ? <>Thẻ trên ảnh sẽ ghi <strong className="font-semibold text-[#c22121]">Sale {discount}%</strong></> : "Nhập số %, giá bán tự tính."}>
            {(props) => <input {...props} inputMode="numeric" autoComplete="off" placeholder="20" value={percentText ?? (discount > 0 ? String(discount) : "")} onChange={(event) => changePercent(event.target.value)} className={cn(input, "tabular-nums")} />}
          </Field>
          <Field label="Giá bán (đồng)" error={errors.price} hint="Tự tính theo %, hoặc nhập tay.">
            {(props) => <input {...props} name="price" inputMode="numeric" autoComplete="off" value={price} onChange={(event) => changePrice(event.target.value)} onBlur={() => setPrice(tidy(price))} className={cn(input, "tabular-nums")} />}
          </Field>
        </div>
        <Field label="Đã bán" error={errors.sold} hint="Để 0 thì cửa hàng ẩn dòng “Đã bán”.">
          {(props) => <input {...props} name="sold" inputMode="numeric" autoComplete="off" defaultValue={formatAmount(product?.sold ?? 0)} className={cn(input, "tabular-nums")} />}
        </Field>
        <Field label="Đường dẫn mua hàng" error={errors.buyUrl} hint="Nút “Mua ngay” mở trang này.">
          {(props) => <input {...props} name="buyUrl" type="url" autoComplete="off" placeholder="https://" defaultValue={product?.buyUrl} className={input} />}
        </Field>
        <section className="sm:col-span-2">
          <h3 className="text-sm font-semibold text-neutral-800">Ảnh</h3>
          <p className="mt-1 mb-3 text-[13px] leading-5 text-neutral-500">Ảnh đầu tiên hiện trên thẻ sản phẩm. Ảnh vuông từ 800 px trở lên là đẹp nhất; ảnh không vuông sẽ được thêm viền trắng.</p>
          <PhotoPicker photos={photos} onChange={(update) => { setPhotos(update); setErrors((current) => ({ ...current, photos: undefined })); edited(); }} uploading={uploading} onUploading={(busy) => { setUploading(busy); edited(); }} />
          {errors.photos && <div className="mt-3"><ErrorNote>{errors.photos}</ErrorNote></div>}
        </section>
        <div className="sm:col-span-2">
          <Field label="Mô tả" error={errors.description} hint="Hiện ở trang chi tiết. Mỗi dòng là một đoạn. Để trống thì trang dùng câu giới thiệu có sẵn.">
            {(props) => <textarea {...props} name="description" defaultValue={product?.description} rows={6} maxLength={5000} className={cn(input, "h-auto py-2.5 leading-6")} />}
          </Field>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 border-t border-neutral-200 px-5 py-3 sm:px-6">
        {product && <button type="button" className={button("outline", "text-[#c22121]")} onClick={() => setDeleting(true)}>Xóa</button>}
        <div role="status" className="min-w-0 flex-1 text-sm leading-5">
          {failure ? <span className="text-[#c22121]">{failure}</span> : <span className="text-[#1c7a3f]">{saved}</span>}
        </div>
        <button disabled={pending || uploading} className={button("primary", "sm:min-w-32")}>{pending ? "Đang lưu..." : uploading ? "Đang tải ảnh..." : product ? "Lưu" : "Thêm sản phẩm"}</button>
      </div>
      {product && <DeleteProduct product={deleting ? product : null} onClose={() => setDeleting(false)} onDeleted={onDeleted} />}
    </form>
  );
}
