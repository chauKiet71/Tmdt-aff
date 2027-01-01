import type { CatalogData, Product } from "@/types/destry";

export const PHOTO_LIMIT = 20;
export type ProductErrors = Partial<Record<"name" | "group" | "price" | "oldPrice" | "sold" | "buyUrl" | "description" | "photos", string>>;
export type ProductInput = Omit<Product, "id" | "slug">;

const MAX_AMOUNT = 10_000_000_000;

/** Writes 120000 as 120.000. */
export const formatAmount = (amount?: number) => amount?.toLocaleString("vi-VN") ?? "";

/** Reads 120000, 120.000, 120,000 and 120.000đ. Anything else is not a number: NaN. */
export function parseAmount(text: string) {
  const digits = text.replace(/[\sđ₫]/g, "");
  return /^(\d+|\d{1,3}([.,]\d{3})+)$/.test(digits) ? Number(digits.replace(/[.,]/g, "")) : NaN;
}

function isWebAddress(text: string) {
  try {
    return ["http:", "https:"].includes(new URL(text).protocol);
  } catch {
    return false;
  }
}

export function parseProduct(form: FormData, { categories }: CatalogData): { input: ProductInput; errors: ProductErrors } {
  const text = (name: string) => String(form.get(name) ?? "").replace(/\r\n/g, "\n").trim();
  const errors: ProductErrors = {};

  const name = text("name").replace(/\s+/g, " ");
  if (!name) errors.name = "Hãy nhập tên sản phẩm.";
  else if (name.length > 200) errors.name = "Tên dài quá 200 ký tự.";

  const group = text("group");
  if (!categories.some(({ groups }) => groups.some(({ id }) => id === group))) errors.group = "Hãy chọn nhóm sản phẩm.";

  const price = parseAmount(text("price"));
  if (!(price > 0 && price <= MAX_AMOUNT)) errors.price = "Hãy nhập giá bằng số, ví dụ 120.000.";

  const oldPrice = text("oldPrice") ? parseAmount(text("oldPrice")) : undefined;
  if (oldPrice !== undefined) {
    if (!(oldPrice <= MAX_AMOUNT)) errors.oldPrice = "Hãy nhập giá gốc bằng số, hoặc để trống.";
    else if (!errors.price && oldPrice <= price) errors.oldPrice = "Giá gốc phải cao hơn giá bán. Để trống nếu không giảm giá.";
  }

  const sold = text("sold") ? parseAmount(text("sold")) : 0;
  if (!(sold <= MAX_AMOUNT)) errors.sold = "Hãy nhập số lượng bằng số.";

  const buyUrl = text("buyUrl");
  if (!isWebAddress(buyUrl)) errors.buyUrl = "Hãy dán đường dẫn đầy đủ, bắt đầu bằng https://";

  const description = text("description");
  if (description.length > 5000) errors.description = "Mô tả dài quá 5.000 ký tự.";

  const photos = [...new Set(form.getAll("photos").map(String))];
  if (photos.length === 0) errors.photos = "Cần ít nhất một ảnh.";
  else if (photos.length > PHOTO_LIMIT) errors.photos = `Tối đa ${PHOTO_LIMIT} ảnh cho mỗi sản phẩm.`;

  const input: ProductInput = { name, group, price, sold, buyUrl, photos };
  if (oldPrice !== undefined) input.oldPrice = oldPrice;
  if (description) input.description = description;
  if (form.get("hidden")) input.hidden = true;
  return { input, errors };
}

/** Fields that can be changed one by one, straight from the product list. */
export const QUICK_FIELDS = ["name", "group", "price", "oldPrice", "sold", "hidden"] as const;
export type QuickField = (typeof QUICK_FIELDS)[number];

/** The form as it would be sent if only one field was changed, so quick changes follow the same rules. */
export function formWithChange(product: Product, field: QuickField, value: string) {
  const form = new FormData();
  const { name, group, price, oldPrice, sold, buyUrl, description, hidden, photos } = product;
  for (const [key, current] of Object.entries({ name, group, price, oldPrice, sold, buyUrl, description, hidden: hidden ? "1" : "" })) form.set(key, String(current ?? ""));
  for (const photo of photos) form.append("photos", photo);
  form.set(field, value);
  return form;
}

export const MAX_DISCOUNT = 90;

/**
 * Prices at a discount, worked out from the original price and rounded to 100 dong. Zero ends the sale: the product
 * costs its original price again.
 */
export function pricesAt(percent: number, { price, oldPrice }: Pick<Product, "price" | "oldPrice">) {
  const original = oldPrice ?? price;
  const reduced = Math.max(1, Math.round((original * (1 - percent / 100)) / 100) * 100);
  return percent > 0 && reduced < original ? { price: reduced, oldPrice: original } : { price: original, oldPrice: undefined };
}
