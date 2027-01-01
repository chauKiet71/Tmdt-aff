import "server-only";
import { discountOf, SHARE_PHOTO } from "@/components/sites/htmldemo-destry/catalog";
import { toPrice } from "@/components/sites/htmldemo-destry/money";
import { ARROW, BURST, SPARKS } from "@/components/sites/htmldemo-destry/sale-shapes";
import type { Product } from "@/types/destry";
import { readProductPhoto } from "./photos";
import stickerLetters from "./sticker-letters.json";

/**
 * Outlines of Montserrat Black (SIL Open Font License), 1000 units to the em, for the few letters the sticker needs.
 * Drawn as shapes because the server has no fonts installed.
 */
const LETTERS: Partial<Record<string, { width: number; path: string }>> = stickerLetters;

const widthOf = (text: string, size: number, spacing = 0) =>
  [...text].reduce((width, letter) => width + (LETTERS[letter]?.width ?? 0) / 1000 + spacing, 0) * size;

interface TextStyle {
  size: number;
  fill: string;
  /** Extra room between letters, in ems. */
  spacing?: number;
  outline?: { color: string; width: number };
}

/** Slanted text from x, standing on y. */
function text(content: string, x: number, y: number, { size, fill, spacing = 0, outline }: TextStyle) {
  const scale = size / 1000;
  let left = 0;
  const shapes = [...content].map((letter) => {
    const shape = `<path transform="translate(${left})" d="${LETTERS[letter]?.path ?? ""}"/>`;
    left += (LETTERS[letter]?.width ?? 0) + spacing * 1000;
    return shape;
  });
  const stroke = outline ? ` stroke="${outline.color}" stroke-width="${outline.width / scale}" stroke-linejoin="round" paint-order="stroke"` : "";
  return `<g transform="translate(${x} ${y}) skewX(-12) scale(${scale} ${-scale})" fill="${fill}"${stroke}>${shapes.join("")}</g>`;
}

const centered = (content: string, x: number, y: number, style: TextStyle) => text(content, x - widthOf(content, style.size, style.spacing) / 2, y, style);

/** SaleSticker as a picture: 100 units wide, over the bottom of a square photo. Keep the two looking alike. */
function stickerSvg(price: number, oldPrice: number, discount: number, size: number) {
  const outline = { color: "#a50008", width: 5 };
  const burst = [
    `<path d="${BURST}" fill="#e50914" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`,
    `<g transform="rotate(-6 102 62)">${centered("GIẢM GIÁ", 102, 46, { size: 20, fill: "#fff", outline })}${centered(`${discount}%`, 102, 94, { size: 54, fill: "#ffe81a", outline })}</g>`,
    `<path d="${SPARKS}" fill="none" stroke="#ffc400" stroke-width="8" stroke-linecap="round"/>`,
    `<path d="${ARROW}" fill="#e50914" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/>`,
  ].join("");

  const before = toPrice(oldPrice);
  const beforeWidth = widthOf(before, 5.6);
  const old = [
    `<rect x="5" y="72" width="${beforeWidth + 6.7}" height="9" rx="3.4" fill="#fff8ee"/>`,
    text(before, 8.4, 78.5, { size: 5.6, fill: "#444" }),
    `<path d="M8.4 76.7h${beforeWidth}" stroke="#e50914" stroke-width="0.7"/>`,
  ].join("");

  const saved = toPrice(oldPrice - price);
  const savedWidth = Math.max(widthOf("Tiết kiệm", 4.3), widthOf(saved, 5)) + 4;
  const savedLeft = 95.7 - savedWidth;
  const now = toPrice(price);
  const priceLeft = 5.8;
  // Long prices shrink until they fit beside the savings.
  const priceSize = Math.min(11, (savedLeft - 2 - priceLeft) / widthOf(now, 1, -0.03));
  const bar = [
    `<rect x="2.4" y="81.4" width="95.2" height="16.2" rx="4.1" fill="url(#bar)" stroke="#fff" stroke-width="0.8"/>`,
    text(now, priceLeft, 89.5 + priceSize * 0.35, { size: priceSize, fill: "#fff", spacing: -0.03 }),
    `<rect x="${savedLeft}" y="82.7" width="${savedWidth}" height="13.6" rx="3" fill="#ffe11a"/>`,
    centered("Tiết kiệm", savedLeft + savedWidth / 2, 88, { size: 4.3, fill: "#c90009" }),
    centered(saved, savedLeft + savedWidth / 2, 93.9, { size: 5, fill: "#c90009" }),
  ].join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="bar" x2="0" y2="1"><stop stop-color="#f5121d"/><stop offset="1" stop-color="#c90009"/></linearGradient>
      <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="0.3" stdDeviation="0.4" flood-opacity="0.35"/></filter>
    </defs>
    <g filter="url(#shadow)"><g transform="translate(1 46.35) scale(${64 / 272})">${burst}</g></g>
    <g filter="url(#shadow)">${old}</g>
    <g filter="url(#shadow)">${bar}</g>
  </svg>`;
}

/**
 * The photo that Facebook, Zalo and others show for a product's link, with the sale sticker when there is a discount.
 * The square photo stands in the middle, so it stays whole where an app cuts the preview to a square.
 */
export async function drawSharePhoto({ price, oldPrice = 0, photos }: Product): Promise<Buffer | null> {
  const photo = await readProductPhoto(photos[0]);
  if (!photo) return null;
  const { default: sharp } = await import("sharp");
  const { width, height } = SHARE_PHOTO;
  const discount = discountOf({ price, oldPrice });
  const left = (width - height) / 2;
  const square = await sharp(photo).resize(height, height, { fit: "contain", background: "#fff" }).toBuffer();
  return sharp(photo)
    .resize(width, height)
    .blur(30)
    .composite([
      { input: square, left, top: 0 },
      ...(discount > 0 ? [{ input: Buffer.from(stickerSvg(price, oldPrice, discount, height)), left, top: 0 }] : []),
    ])
    .flatten({ background: "#fff" })
    .jpeg({ quality: 85 })
    .toBuffer();
}
