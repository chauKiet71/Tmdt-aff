import { discountOf } from "@/components/sites/htmldemo-destry/catalog";
import type { Product } from "@/types/destry";

/** Ready-made filters of the product list. The overview counts and links to them. */
export const VIEWS = [
  { id: "", label: "Tất cả", has: () => true },
  { id: "dang-ban", label: "Đang bán", has: ({ hidden }: Product) => !hidden },
  { id: "giam-gia", label: "Đang giảm giá", has: (product: Product) => discountOf(product) > 0 },
  { id: "dang-an", label: "Đang ẩn", has: ({ hidden }: Product) => hidden === true },
  { id: "thieu-mo-ta", label: "Chưa có mô tả", has: ({ description }: Product) => !description },
  { id: "it-anh", label: "Ít ảnh", has: ({ photos }: Product) => photos.length < 3 },
] as const;

export type ViewId = (typeof VIEWS)[number]["id"];

export const viewHref = (id: ViewId) => (id ? `/admin/products?xem=${id}` : "/admin/products");
export const countView = (products: Product[], id: ViewId) => products.filter(VIEWS.find((view) => view.id === id)!.has).length;
