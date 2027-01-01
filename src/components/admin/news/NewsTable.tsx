"use client";

import { ExternalLink, Pencil, Plus, Search, Tags, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { deleteArticle } from "@/app/admin/news-actions";
import { articleDate, articleHref, newsPhotoSrc, toLocalTime } from "@/components/sites/htmldemo-destry/blog";
import { slugify } from "@/components/sites/htmldemo-destry/catalog";
import { cn } from "@/lib/utils";
import type { Article, Topic } from "@/types/destry";
import { button, heading, iconButton, input, panel } from "../styles";
import { Dialog, ErrorNote } from "../ui";
import { useAction } from "../use-action";
import { editHref } from "./edit-href";
import { ScoreBadge } from "./ScoreBadge";

export interface NewsRow extends Pick<Article, "id" | "title" | "slug" | "topic" | "keyword" | "cover" | "publishedAt" | "noindex"> {
  status: "live" | "later" | "draft";
  score: number;
}

const VIEWS: { id: string; label: string; has: (row: NewsRow) => boolean }[] = [
  { id: "", label: "Tất cả", has: () => true },
  { id: "da-dang", label: "Đã đăng", has: ({ status }) => status === "live" },
  { id: "hen-gio", label: "Hẹn giờ", has: ({ status }) => status === "later" },
  { id: "nhap", label: "Bản nháp", has: ({ status }) => status === "draft" },
  { id: "can-toi-uu", label: "Cần tối ưu", has: ({ score }) => score < 80 },
];
const SORTS: Record<string, { label: string; compare: (a: NewsRow, b: NewsRow) => number }> = {
  "moi": { label: "Mới nhất", compare: (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) },
  "diem-thap": { label: "Điểm SEO thấp trước", compare: (a, b) => a.score - b.score },
  "diem-cao": { label: "Điểm SEO cao trước", compare: (a, b) => b.score - a.score },
};

const statusText = ({ status, publishedAt }: NewsRow) =>
  status === "draft" ? "Bản nháp" : status === "live" ? `Đăng ${articleDate(publishedAt)}` : `Hẹn ${toLocalTime(publishedAt).slice(11)}, ${articleDate(publishedAt)}`;

export function NewsTable({ rows, topics }: { rows: NewsRow[]; topics: Topic[] }) {
  const address = useSearchParams();
  const [removing, setRemoving] = useState<NewsRow | null>(null);
  const { pending, error, run } = useAction();
  const search = address.get("tim") ?? "";
  const topic = address.get("chu-de") ?? "";
  const view = VIEWS.find(({ id }) => id === address.get("xem")) ?? VIEWS[0];
  const sort = SORTS[address.get("xep") ?? ""] ? address.get("xep")! : "moi";

  const filter = (changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    window.history.replaceState(null, "", next.size > 0 ? `?${next}` : window.location.pathname);
  };

  const words = slugify(search).split("-").filter(Boolean);
  const matching = rows.filter((row) => (!topic || row.topic === topic) && words.every((word) => slugify(`${row.title} ${row.keyword}`).includes(word)));
  const found = matching.filter(view.has).toSorted(SORTS[sort].compare);
  const labels = new Map(topics.map(({ id, label }) => [id, label]));

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className={cn(heading, "text-2xl")}>Tin tức</h1>
        <div className="flex gap-2">
          <Link href="/admin/news/topics" className={button("outline")}><Tags /> Chủ đề</Link>
          <Link href={editHref()} className={button()}><Plus /> Viết bài mới</Link>
        </div>
      </div>

      <div role="group" aria-label="Lọc theo tình trạng" className="mb-4 flex gap-5 overflow-x-auto [scrollbar-width:none] shadow-[inset_0_-1px_var(--color-neutral-300)]">
        {VIEWS.map(({ id, label, has }) => (
          <button key={id} type="button" aria-pressed={id === view.id} onClick={() => filter({ xem: id })} className={cn("flex h-11 shrink-0 cursor-pointer items-center gap-2 border-b-2 border-transparent text-[15px] whitespace-nowrap text-neutral-600 hover:text-neutral-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545]", id === view.id && "border-[#ff4545] font-semibold text-neutral-900")}>
            {label}<span className="text-[13px] font-medium text-neutral-500 tabular-nums">{matching.filter(has).length}</span>
          </button>
        ))}
      </div>
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_200px_200px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3.5 left-3 size-4 text-neutral-400" />
          <input type="search" aria-label="Tìm bài viết" placeholder="Tìm theo tiêu đề hoặc từ khóa" defaultValue={search} onChange={(event) => filter({ tim: event.target.value })} className={cn(input, "pl-9")} />
        </div>
        <select aria-label="Chủ đề" value={topic} onChange={(event) => filter({ "chu-de": event.target.value })} className={input}>
          <option value="">Tất cả chủ đề</option>
          {topics.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
        <select aria-label="Sắp xếp" value={sort} onChange={(event) => filter({ xep: event.target.value })} className={input}>
          {Object.entries(SORTS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      {found.length === 0 ? (
        <p className={cn(panel, "px-4 py-14 text-center text-neutral-500")}>{rows.length === 0 ? "Chưa có bài viết nào. Bấm “Viết bài mới” để bắt đầu." : "Không có bài nào khớp. Hãy thử từ khóa ngắn hơn hoặc mục khác."}</p>
      ) : (
        <ul className={cn(panel, "divide-y divide-neutral-100 overflow-hidden")}>
          <li aria-hidden className="grid grid-cols-[minmax(0,1fr)_130px_160px_56px_172px] gap-4 px-4 py-3 text-[13px] font-medium text-neutral-600 max-xl:hidden"><span>Bài viết</span><span>Chủ đề</span><span>Tình trạng</span><span>SEO</span><span /></li>
          {found.map((row) => (
            <li key={row.id} className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3 hover:bg-neutral-50 xl:grid-cols-[minmax(0,1fr)_130px_160px_56px_172px]">
              <Link href={editHref(row.id)} className="flex min-w-0 items-center gap-3 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-[#ff4545]">
                {row.cover ? <Image src={newsPhotoSrc(row.cover, "narrow")} alt="" width={84} height={56} unoptimized className="h-14 w-21 shrink-0 rounded border border-neutral-200 object-cover" /> : <span className="flex h-14 w-21 shrink-0 items-center justify-center rounded bg-neutral-100 text-xs text-neutral-500">Chưa có ảnh</span>}
                <span className="min-w-0">
                  <span className="line-clamp-2 text-[15px] leading-5 font-medium text-neutral-900 underline-offset-2 group-hover:underline">{row.title}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-neutral-500">{row.keyword ? `Từ khóa: ${row.keyword}` : "Chưa có từ khóa"}{row.noindex && " · Ẩn khỏi Google"}</span>
                  <span className="block text-[13px] text-neutral-500 xl:hidden">{statusText(row)}</span>
                </span>
              </Link>
              <span className="text-sm text-neutral-700 max-xl:hidden">{labels.get(row.topic) ?? "Chưa chọn"}</span>
              <span className={cn("text-sm max-xl:hidden", row.status === "live" ? "text-neutral-700" : "font-medium text-neutral-900")}>{statusText(row)}</span>
              <span className="flex flex-col items-end gap-2 xl:contents">
                <ScoreBadge score={row.score} className="xl:justify-self-start" />
                <span aria-hidden className="flex items-center gap-1 text-[13px] font-semibold text-neutral-700 xl:hidden"><Pencil className="size-3.5" /> Sửa</span>
              </span>
              <span className="relative z-10 flex items-center justify-end max-xl:hidden">
                <Link href={editHref(row.id)} aria-label={`Sửa ${row.title}`} className={button("outline", "mr-1 h-9 px-3")}><Pencil /> Sửa</Link>
                {row.status === "live" && <a href={articleHref(row)} target="_blank" rel="noopener" aria-label={`Xem ${row.title} trên cửa hàng`} title="Xem trên cửa hàng" className={iconButton}><ExternalLink /></a>}
                <button type="button" aria-label={`Xóa ${row.title}`} title="Xóa" className={cn(iconButton, "hover:text-[#d92d2d]")} onClick={() => setRemoving(row)}><Trash2 /></button>
              </span>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={removing !== null} title="Xóa bài viết này?" onClose={() => setRemoving(null)}>
        <p className="mb-3"><strong className="font-semibold text-neutral-900">{removing?.title}</strong> sẽ biến mất khỏi trang tin tức. Không thể hoàn tác.</p>
        <ErrorNote>{error}</ErrorNote>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" autoFocus className={button("outline")} onClick={() => setRemoving(null)}>Giữ lại</button>
          <button type="button" disabled={pending} className={button("danger")} onClick={() => removing && run(() => deleteArticle(removing.id), () => setRemoving(null))}>{pending ? "Đang xóa..." : "Xóa bài viết"}</button>
        </div>
      </Dialog>
    </>
  );
}
