import { TODO_MARK } from "@/lib/destry/article-body";
import type { BodyNode } from "@/types/destry";

/** Ready-made outlines. Lines with the mark say what to write; an article cannot be published while one is left. */

const p = (text: string): BodyNode => ({ type: "paragraph", content: [{ type: "text", text: `${TODO_MARK} ${text}` }] });
const h2 = (text: string): BodyNode => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });
const h3 = (text: string): BodyNode => ({ type: "heading", attrs: { level: 3 }, content: [{ type: "text", text }] });
const list = (type: "bulletList" | "orderedList", ...items: string[]): BodyNode => ({ type, content: items.map((item) => ({ type: "listItem", content: [p(item)] })) });
const row = (type: "tableHeader" | "tableCell", ...cells: string[]): BodyNode => ({
  type: "tableRow",
  content: cells.map((text) => ({ type, attrs: { colspan: 1, rowspan: 1 }, content: [{ type: "paragraph", content: [{ type: "text", text }] }] })),
});

/** For the start of a heading. */
const first = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const OUTLINES: { id: string; label: string; hint: string; make: (keyword: string) => BodyNode[] }[] = [
  {
    id: "how",
    label: "Hướng dẫn",
    hint: "“Cách...”, từng bước",
    make: (k) => [
      p(`Mở bài 2 đến 3 câu: người đọc đang gặp chuyện gì, và bài này giúp họ làm được gì. Nhắc tới “${k}”.`),
      h2(`${first(k)}: cần chuẩn bị gì?`),
      list("bulletList", "Món cần có thứ nhất", "Món cần có thứ hai"),
      h2("Các bước thực hiện"),
      h3("Bước 1"),
      p("Làm gì, làm thế nào, mất bao lâu. Thêm ảnh bạn tự chụp."),
      h3("Bước 2"),
      p("Viết tiếp bước hai."),
      h3("Bước 3"),
      p("Viết tiếp bước ba."),
      h2("Lỗi hay gặp và cách sửa"),
      list("bulletList", "Lỗi thứ nhất, vì sao xảy ra, sửa thế nào", "Lỗi thứ hai"),
      h2("Nên dùng sản phẩm nào?"),
      p("Giới thiệu 1 đến 3 sản phẩm hợp với bài và chèn bằng nút Sản phẩm."),
    ],
  },
  {
    id: "compare",
    label: "So sánh",
    hint: "A hay B, nên chọn loại nào",
    make: (k) => [
      p(`Trả lời ngay trong 2 câu đầu: ai nên chọn loại nào. Nhắc tới “${k}”.`),
      h2(`Bảng so sánh ${k}`),
      { type: "table", content: [row("tableHeader", "Tiêu chí", "Loại A", "Loại B"), row("tableCell", "Giá", `${TODO_MARK}`, `${TODO_MARK}`), row("tableCell", "Độ bền", `${TODO_MARK}`, `${TODO_MARK}`), row("tableCell", "Hợp với ai", `${TODO_MARK}`, `${TODO_MARK}`)] },
      h2("Loại A: ưu và nhược điểm"),
      p("Nói bằng trải nghiệm thật của bạn, có ví dụ cụ thể."),
      h2("Loại B: ưu và nhược điểm"),
      p("Viết theo cùng thứ tự với loại A để dễ so."),
      h2(`Nên chọn ${k} nào?`),
      list("bulletList", "Nếu bạn cần..., hãy chọn loại A", "Nếu bạn cần..., hãy chọn loại B"),
    ],
  },
  {
    id: "list",
    label: "Danh sách gợi ý",
    hint: "“Top 5...”, “7 mẫu...”",
    make: (k) => [
      p(`Nói rõ bạn chọn theo tiêu chí nào. Nhắc tới “${k}”.`),
      h2(`Tiêu chí chọn ${k}`),
      list("bulletList", "Tiêu chí thứ nhất", "Tiêu chí thứ hai", "Tiêu chí thứ ba"),
      h2(`Những ${k} đáng mua nhất`),
      ...[1, 2, 3].flatMap((n) => [h3(`${n}. Tên sản phẩm`), p("Hợp với ai, điểm hay, điểm chưa hay. Chèn sản phẩm bằng nút Sản phẩm.")]),
      h2("Mua xong cần lưu ý gì?"),
      p("Cách kiểm tra khi nhận hàng, cách bảo quản."),
    ],
  },
  {
    id: "review",
    label: "Đánh giá sản phẩm",
    hint: "Dùng thử và nhận xét",
    make: (k) => [
      p(`Kết luận ngắn: ${k} có đáng mua không, hợp với ai.`),
      h2(`${first(k)} là gì, giá bao nhiêu?`),
      p("Thông tin chính: chất liệu, kích thước, giá. Chèn sản phẩm bằng nút Sản phẩm."),
      h2("Trải nghiệm thực tế"),
      p("Bạn đã dùng bao lâu, dùng thế nào, kết quả ra sao. Thêm ảnh thật."),
      h2("Ưu điểm và nhược điểm"),
      list("bulletList", "Ưu điểm", "Nhược điểm"),
      h2(`Ai nên mua ${k}?`),
      p("Nói rõ cả người không nên mua."),
    ],
  },
];
