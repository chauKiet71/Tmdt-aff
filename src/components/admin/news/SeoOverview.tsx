import { ChevronRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { stateOf, type CheckState } from "@/lib/destry/seo";
import type { ReportedArticle } from "@/lib/destry/news-report";
import { cn } from "@/lib/utils";
import type { Product, SiteData, Topic } from "@/types/destry";
import { heading, panel } from "../styles";
import { countView, viewHref } from "../views";
import { editHref } from "./edit-href";
import { ScoreBadge, STATE_COLORS, STATE_NAMES } from "./ScoreBadge";
import { SiteForm } from "./SiteForm";

interface SeoOverviewProps {
  report: ReportedArticle[];
  products: Product[];
  topics: Topic[];
  site: SiteData;
  /** The shop's address, when it is known. */
  address?: string;
}

interface Task {
  state: CheckState;
  label: string;
  why: string;
  href: string;
}

const link = "transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545]";
const ORDER: Record<CheckState, number> = { bad: 0, fair: 1, good: 2 };

/** What is holding the shop back, the most important first. */
function tasksOf({ report, products, topics, site, address }: SeoOverviewProps): Task[] {
  const live = report.filter(({ status }) => status !== "draft");
  const failing = (id: string) => live.filter(({ seo }) => seo.checks.some((check) => check.id === id && check.state === "bad"));
  const tasks: Task[] = [];
  if (!address) tasks.push({ state: "bad", label: "Chưa có địa chỉ trang web", why: "Sitemap và thẻ chia sẻ đang ghi địa chỉ của máy này. Điền tên miền khi đưa cửa hàng lên mạng.", href: "#site" });
  if (!site.googleCode) tasks.push({ state: "bad", label: "Chưa kết nối Google Search Console", why: "Đây là cách nhanh nhất để báo Google có bài mới, và là nơi xem từ khóa nào đang có người bấm.", href: "#site" });
  const unnamed = live.filter(({ article }) => !article.keyword);
  if (unnamed.length > 0) tasks.push({ state: "bad", label: `${unnamed.length} bài chưa có từ khóa chính`, why: "Không có từ khóa thì khó biết bài đang nhắm tới ai.", href: editHref(unnamed[0].article.id) });
  const twins = failing("keyword-unique");
  if (twins.length > 0) tasks.push({ state: "bad", label: `${twins.length} bài trùng từ khóa với bài khác`, why: "Các bài này giành thứ hạng của nhau.", href: editHref(twins[0].article.id) });
  const broken = failing("broken");
  if (broken.length > 0) tasks.push({ state: "bad", label: `${broken.length} bài có liên kết hỏng`, why: "Người đọc và Google gặp trang lỗi.", href: editHref(broken[0].article.id) });
  const weak = live.filter(({ seo }) => stateOf(seo.score) !== "good");
  if (weak.length > 0) tasks.push({ state: "fair", label: `${weak.length} bài dưới 80 điểm`, why: "Sửa bài đã có thường nhanh có kết quả hơn viết bài mới.", href: "/admin/news?xem=can-toi-uu&xep=diem-thap" });
  const bare = countView(products, "thieu-mo-ta");
  if (bare > 0) tasks.push({ state: "fair", label: `${bare} sản phẩm chưa có mô tả`, why: "Các trang này gần giống nhau nên Google khó xếp hạng. Hãy viết trước cho món bán chạy.", href: viewHref("thieu-mo-ta") });
  const empty = topics.filter(({ id }) => !live.some(({ article }) => article.topic === id));
  if (empty.length > 0) tasks.push({ state: "fair", label: `Chủ đề chưa có bài: ${empty.map(({ label }) => label).join(", ")}`, why: "Chủ đề trống không hiện trên trang.", href: "/admin/news/topics" });
  const vague = topics.filter(({ description }) => !description);
  if (vague.length > 0) tasks.push({ state: "fair", label: `${vague.length} chủ đề chưa có giới thiệu`, why: "Google dùng dòng này làm mô tả cho trang chủ đề.", href: "/admin/news/topics" });
  return tasks.toSorted((a, b) => ORDER[a.state] - ORDER[b.state]);
}

function Panel({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn(panel, "scroll-mt-20 overflow-hidden")}>
      <h2 id={`${id}-title`} className={cn(heading, "px-5 pt-4 text-base")}>{title}</h2>
      {note && <p className="px-5 pt-1 text-[13px] leading-5 text-neutral-600">{note}</p>}
      {children}
    </section>
  );
}

export function SeoOverview(props: SeoOverviewProps) {
  const { report, site, address, topics } = props;
  const live = report.filter(({ status }) => status !== "draft");
  const average = live.length > 0 ? Math.round(live.reduce((sum, { seo }) => sum + seo.score, 0) / live.length) : 0;
  const tasks = tasksOf(props);
  const labels = new Map(topics.map(({ id, label }) => [id, label]));
  const tiles = [
    { label: "Điểm trung bình", value: average, href: "/admin/news" },
    { label: "Bài trên trang", value: live.length, href: "/admin/news?xem=da-dang" },
    { label: "Bài cần tối ưu", value: live.filter(({ seo }) => stateOf(seo.score) !== "good").length, href: "/admin/news?xem=can-toi-uu" },
    { label: "Từ khóa đang nhắm", value: new Set(live.map(({ article }) => article.keyword.toLowerCase()).filter(Boolean)).size, href: "#keywords" },
  ];
  const base = address ?? "";
  const tools = [
    { label: "Google Search Console", note: "Gửi sitemap, yêu cầu Google đọc bài mới, xem thứ hạng", href: "https://search.google.com/search-console" },
    { label: "Kiểm tra dữ liệu cấu trúc", note: "Dán địa chỉ bài đã đăng để xem Google hiểu bài thế nào", href: "https://search.google.com/test/rich-results" },
    { label: "Đo tốc độ trang", note: "Trang nhanh giữ được người đọc", href: "https://pagespeed.web.dev/" },
    { label: "Sitemap của cửa hàng", note: `${base}/sitemap.xml, tự cập nhật khi có bài hoặc sản phẩm mới`, href: "/sitemap.xml" },
    { label: "Robots của cửa hàng", note: `${base}/robots.txt, chặn Google vào trang quản trị`, href: "/robots.txt" },
  ];

  return (
    <>
      <h1 className={cn(heading, "mb-5 text-2xl")}>SEO</h1>
      <ul className={cn(panel, "mb-5 grid grid-cols-2 overflow-hidden lg:grid-cols-4")}>
        {tiles.map(({ label, value, href }, i) => (
          <li key={label} className={cn("border-neutral-200", i % 2 === 1 && "border-l", i > 1 && "max-lg:border-t", i === 2 && "lg:border-l")}>
            <Link href={href} className={cn(link, "block px-5 py-4")}><span className="text-sm text-neutral-600">{label}</span><strong className="mt-1 block text-3xl leading-9 font-semibold text-neutral-900">{value}</strong></Link>
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="grid min-w-0 gap-5">
          <Panel id="tasks" title="Việc nên làm" note={tasks.length === 0 ? "Không còn việc nào. Hãy viết bài mới đều đặn và cập nhật bài cũ." : undefined}>
            <ul className="divide-y divide-neutral-100 pt-2">
              {tasks.map(({ state, label, why, href }) => (
                <li key={label}>
                  <Link href={href} className={cn(link, "flex items-center gap-4 px-5 py-3")}>
                    <span className={cn("w-20 shrink-0 rounded py-0.5 text-center text-xs font-semibold", STATE_COLORS[state])}>{state === "bad" ? "Quan trọng" : "Nên làm"}</span>
                    <span className="min-w-0 flex-1 text-[15px] leading-5 text-neutral-900">{label}<span className="mt-0.5 block text-[13px] leading-[18px] text-neutral-600">{why}</span></span>
                    <ChevronRight className="size-4 shrink-0 text-neutral-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel id="keywords" title="Bản đồ từ khóa" note="Mỗi bài nhắm một từ khóa. Cột cuối là việc đáng sửa nhất của bài đó.">
            <div className="relative mt-2 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-neutral-200 text-[13px] text-neutral-600"><tr><th scope="col" className="py-2.5 pl-5 font-medium">Từ khóa</th><th scope="col" className="px-3 font-medium">Bài viết</th><th scope="col" className="px-3 font-medium">Điểm</th><th scope="col" className="py-2.5 pr-5 pl-3 font-medium">Nên sửa trước</th></tr></thead>
                <tbody className="divide-y divide-neutral-100">
                  {report.toSorted((a, b) => a.seo.score - b.seo.score).map(({ article, status, seo }) => {
                    const worst = seo.checks.filter(({ state }) => state !== "good").toSorted((a, b) => ORDER[a.state] - ORDER[b.state] || b.weight - a.weight)[0];
                    return (
                      <tr key={article.id} className="align-top">
                        <td className="py-3 pl-5 font-medium text-neutral-900">{article.keyword || <span className="font-normal text-[#a81f1f]">Chưa có</span>}</td>
                        <td className="px-3 py-3"><Link href={editHref(article.id)} className="text-neutral-800 underline-offset-2 hover:underline">{article.title}</Link><span className="block text-[13px] text-neutral-500">{labels.get(article.topic) ?? "Chưa có chủ đề"}{status === "draft" && " · Bản nháp"}{status === "later" && " · Hẹn giờ"}</span></td>
                        <td className="px-3 py-2.5"><ScoreBadge score={seo.score} /><span className="sr-only">{STATE_NAMES[stateOf(seo.score)]}</span></td>
                        <td className="py-3 pr-5 pl-3 text-neutral-700">{worst?.label ?? "Đã đạt mọi mục"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        <div className="grid min-w-0 gap-5">
          <Panel id="site" title="Thông tin cho Google"><SiteForm site={site} address={address} /></Panel>
          <Panel id="tools" title="Công cụ">
            <ul className="divide-y divide-neutral-100 pt-2">
              {tools.map(({ label, note, href }) => (
                <li key={href}><a href={href} target="_blank" rel="noopener noreferrer" className={cn(link, "flex items-center gap-4 px-5 py-3")}><span className="min-w-0 flex-1 text-[15px] leading-5 text-neutral-900">{label}<span className="mt-0.5 block text-[13px] leading-[18px] break-words text-neutral-600">{note}</span></span><ExternalLink className="size-4 shrink-0 text-neutral-400" /></a></li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
