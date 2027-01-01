import type { BuyClick, BuyPlace } from "@/types/destry";

export const PLACES: Record<BuyPlace, string> = {
  list: "Danh sách",
  detail: "Trang chi tiết",
  quick: "Xem nhanh",
  wishlist: "Yêu thích",
  article: "Bài viết",
};

/** `days` counts today as the first one. */
export const PERIODS = [
  { id: "hom-nay", label: "Hôm nay", days: 1 },
  { id: "7-ngay", label: "7 ngày qua", days: 7 },
  { id: "", label: "30 ngày qua", days: 30 },
  { id: "tat-ca", label: "Tất cả", days: Infinity },
] as const;

const DAY = 24 * 60 * 60 * 1000;
/** Vietnam is always 7 hours ahead; the server's own clock may be set to another zone. */
const VIETNAM = 7 * 60 * 60 * 1000;
const dayOf = (time: number) => Math.floor((time + VIETNAM) / DAY);

export const within = (clicks: BuyClick[], days: number, now: number) => clicks.filter(({ time }) => dayOf(now) - dayOf(time) < days);

export interface ProductClicks {
  product: number;
  count: number;
  /** Where most of them were made. */
  place: BuyPlace;
  last: number;
}

/** One entry per product, the most clicked one first. */
export function byProduct(clicks: BuyClick[]): ProductClicks[] {
  return [...Map.groupBy(clicks, ({ product }) => product)]
    .map(([product, own]) => {
      const places = [...Map.groupBy(own, ({ place }) => place)].toSorted(([, a], [, b]) => b.length - a.length);
      return { product, count: own.length, place: places[0][0], last: own.reduce((last, { time }) => Math.max(last, time), 0) };
    })
    .toSorted((a, b) => b.count - a.count || b.last - a.last);
}

const clock = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const calendar = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });

export function formatWhen(time: number, now: number) {
  const ago = dayOf(now) - dayOf(time);
  return `${clock.format(time)} ${ago === 0 ? "hôm nay" : ago === 1 ? "hôm qua" : calendar.format(time)}`;
}
