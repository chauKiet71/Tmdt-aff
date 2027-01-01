"use client";

import { ArrowLeft, ExternalLink, Eye, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { deleteArticle, saveArticle } from "@/app/admin/news-actions";
import { articleHref, fromLocalTime, toLocalTime } from "@/components/sites/htmldemo-destry/blog";
import { photoSrc, productHref, slugify } from "@/components/sites/htmldemo-destry/catalog";
import { toPrice } from "@/components/sites/htmldemo-destry/money";
import type { FieldErrors } from "@/lib/destry/admin-save";
import { openingOf } from "@/lib/destry/article-body";
import { analyze, DESCRIPTION_LIMIT, TITLE_LIMIT } from "@/lib/destry/seo";
import { cn } from "@/lib/utils";
import type { Article, NewsPhoto, Product, Question, Topic } from "@/types/destry";
import { attempt } from "../quick-edit";
import { button, iconButton, input, panel } from "../styles";
import { Dialog, ErrorNote, Field } from "../ui";
import { useAction } from "../use-action";
import { BodyEditor } from "./BodyEditor";
import { CoverField } from "./CoverField";
import { editHref } from "./edit-href";
import { PickList, type PickItem } from "./PickList";
import { ScoreBadge } from "./ScoreBadge";
import { SearchPreview, SharePreview, type PreviewSite } from "./SearchPreview";
import { SeoChecks } from "./SeoChecks";

export interface ArticleEditorProps {
  /** Missing for a new article. */
  article?: Article;
  topics: Topic[];
  /** Those that visitors can see. */
  products: Product[];
  /** All articles, for links and to compare keywords. */
  articles: Pick<Article, "id" | "title" | "slug" | "keyword" | "published">[];
  /** Addresses that open a page in the shop. */
  paths: string[];
  site: PreviewSite;
}

interface Draft {
  title: string;
  slug: string;
  /** False while the address follows the title. */
  ownSlug: boolean;
  topic: string;
  /** As in the date field; empty for "when it is published". */
  date: string;
  cover?: NewsPhoto;
  excerpt: string;
  body: Article["body"];
  faq: (Question & { key: number })[];
  products: number[];
  author: string;
  keyword: string;
  related: string;
  seoTitle: string;
  seoDescription: string;
  noindex: boolean;
}

const EMPTY: Draft = { title: "", slug: "", ownSlug: false, topic: "", date: "", excerpt: "", body: { type: "doc", content: [] }, faq: [], products: [], author: "", keyword: "", related: "", seoTitle: "", seoDescription: "", noindex: false };

const draftOf = (article: Article): Draft => ({
  title: article.title,
  slug: article.slug,
  ownSlug: true,
  topic: article.topic,
  date: toLocalTime(article.publishedAt),
  cover: article.cover,
  excerpt: article.excerpt,
  body: article.body,
  faq: article.faq.map((item, key) => ({ ...item, key })),
  products: article.products,
  author: article.author ?? "",
  keyword: article.keyword,
  related: article.relatedKeywords.join(", "),
  seoTitle: article.seoTitle ?? "",
  seoDescription: article.seoDescription ?? "",
  noindex: article.noindex ?? false,
});

const relatedOf = (text: string) => text.split(/[,\n]/).map((word) => word.trim()).filter(Boolean);
const productItems = (products: Product[]): PickItem[] => products.map(({ id, name, price, photos }) => ({ key: String(id), label: name, note: toPrice(price), photo: photoSrc(photos[0], "small-product") }));

/** Unsaved work is kept in this browser as well, so a closed tab or a lost connection does not cost the text. */
const backupKey = (id: number | null) => `destry-news-${id ?? "new"}`;
interface Backup {
  time: number;
  draft: Draft;
}
function readBackup(id: number | null): Backup | null {
  try {
    return JSON.parse(localStorage.getItem(backupKey(id)) ?? "null");
  } catch {
    return null;
  }
}
function writeBackup(id: number | null, draft: Draft | null) {
  try {
    if (draft) localStorage.setItem(backupKey(id), JSON.stringify({ time: Date.now(), draft } satisfies Backup));
    else localStorage.removeItem(backupKey(id));
  } catch {
    // Private windows and full storage have no backup; saving to the server still works.
  }
}

const Counter = ({ length, limit }: { length: number; limit: number }) => <span className={cn("tabular-nums", length > limit && "font-semibold text-[#c22121]")}>{length}/{limit} ký tự</span>;

function Card({ title, children }: { title?: string; children: ReactNode }) {
  return <section className={cn(panel, "grid grid-cols-[minmax(0,1fr)] gap-5 p-5")}>{title && <h2 className="text-[15px] font-semibold text-neutral-900">{title}</h2>}{children}</section>;
}

export function ArticleEditor({ article, topics, products, articles, paths, site }: ArticleEditorProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(article ? { id: article.id, slug: article.slug, published: article.published, publishedAt: article.publishedAt } : null);
  const id = saved?.id ?? null;
  const [draft, setDraft] = useState(() => (article ? draftOf(article) : EMPTY));
  const [dirty, setDirty] = useState(false);
  const [backup, setBackup] = useState(() => readBackup(id));
  /** Changes when the text is replaced from outside the text editor, which then starts again. */
  const [version, setVersion] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [tab, setTab] = useState<"seo" | "info">("seo");
  const [dialog, setDialog] = useState<"products" | "delete" | null>(null);
  /** The time, for telling a public article from a scheduled one. */
  const [now, setNow] = useState(() => Date.now());
  const [pending, start] = useTransition();
  const deleting = useAction();

  const change = (part: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...part }));
    setDirty(true);
    setMessage(null);
    setErrors((current) => (Object.keys(part).some((key) => current[key]) ? { ...current, ...Object.fromEntries(Object.keys(part).map((key) => [key, undefined])) } : current));
  };

  useEffect(() => {
    if (!dirty || backup) return;
    const timer = setTimeout(() => writeBackup(id, draft), 800);
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeunload", warn);
    };
  }, [dirty, backup, draft, id]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const slug = draft.ownSlug ? slugify(draft.slug) : slugify(draft.title);
  const settled = useDeferredValue(draft);
  const known = useMemo(() => new Set(paths), [paths]);
  const result = useMemo(
    () => analyze({ ...settled, id, slug: settled.ownSlug ? slugify(settled.slug) : slugify(settled.title), relatedKeywords: relatedOf(settled.related) }, { articles, paths: known }),
    [settled, id, articles, known],
  );
  const pages = useMemo<PickItem[]>(
    () => [
      ...articles.filter((other) => other.id !== id && known.has(articleHref(other))).map((other) => ({ key: articleHref(other), label: other.title, note: "Bài viết" })),
      ...products.map((product) => ({ key: productHref(product), label: product.name, note: "Sản phẩm", photo: photoSrc(product.photos[0], "small-product") })),
      { key: "/shop-grid", label: "Cửa hàng", note: "Trang" },
      { key: "/blog", label: "Tin tức", note: "Trang" },
      { key: "/contact", label: "Liên hệ", note: "Trang" },
    ],
    [articles, products, known, id],
  );

  const save = (published: boolean) =>
    start(async () => {
      const { ownSlug, date, related, faq, ...rest } = draft;
      const sent = draft;
      const answer = await attempt(
        saveArticle(id, {
          ...rest,
          slug: ownSlug ? slug : "",
          published,
          publishedAt: date ? fromLocalTime(date) : "",
          faq: faq.map(({ question, answer: text }) => ({ question, answer: text })),
          relatedKeywords: relatedOf(related),
        }),
      );
      if (!answer.ok) {
        setErrors(answer.errors ?? {});
        setMessage({ text: answer.message, bad: true });
        if (answer.errors?.topic) setTab("info");
        else if (answer.errors?.slug) setTab("seo");
        return;
      }
      writeBackup(id, null);
      setSaved(answer);
      setNow(Date.now());
      setErrors({});
      setDirty(false);
      // Whatever was typed while it was being saved stays, and stays unsaved.
      setDraft((current) => {
        if (current !== sent) setDirty(true);
        return { ...current, slug: answer.slug, ownSlug: true, date: published || current.date ? toLocalTime(answer.publishedAt) : "" };
      });
      const later = Date.parse(answer.publishedAt) > Date.now();
      setMessage({ text: !published ? "Đã lưu nháp." : later ? `Đã hẹn đăng lúc ${toLocalTime(answer.publishedAt).slice(11)} ngày ${toLocalTime(answer.publishedAt).slice(0, 10).split("-").reverse().join("/")}.` : saved?.published ? "Đã cập nhật bài trên trang." : "Đã đăng bài." });
      if (id === null) window.history.replaceState(null, "", editHref(answer.id));
    });

  const seoTitle = draft.seoTitle || draft.title;
  const seoDescription = draft.seoDescription || draft.excerpt || openingOf(draft.body);
  const live = saved?.published === true && Date.parse(saved.publishedAt) <= now;
  const status = !saved ? "Bài mới" : !saved.published ? "Bản nháp" : live ? "Đã đăng" : "Hẹn giờ";
  const setQuestion = (key: number, part: Partial<Question>) => change({ faq: draft.faq.map((item) => (item.key === key ? { ...item, ...part } : item)) });

  const seoPanel = (
    <>
      <Card title="Từ khóa">
        <Field label="Từ khóa chính" hint={draft.keyword.trim() ? <>Xem thử: <a className="underline underline-offset-2 hover:text-neutral-900" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/search?hl=vi&q=${encodeURIComponent(draft.keyword)}`}>kết quả Google</a>, <a className="underline underline-offset-2 hover:text-neutral-900" target="_blank" rel="noopener noreferrer" href={`https://trends.google.com/trends/explore?geo=VN&q=${encodeURIComponent(draft.keyword)}`}>độ quan tâm</a></> : "Cụm từ khách gõ để tìm ra bài. Cụm cụ thể như “cách quàng khăn len dài” dễ lên hạng hơn “khăn”."}>
          {(props) => <input {...props} value={draft.keyword} maxLength={100} autoComplete="off" onChange={(event) => change({ keyword: event.target.value })} className={input} />}
        </Field>
        <Field label="Từ khóa phụ" hint="Cách nhau bằng dấu phẩy. Lấy ở phần “Mọi người cũng tìm kiếm” của Google.">
          {(props) => <textarea {...props} rows={2} value={draft.related} onChange={(event) => change({ related: event.target.value })} className={cn(input, "h-auto py-2.5 leading-6")} />}
        </Field>
      </Card>
      <Card>
        <SeoChecks result={result} />
      </Card>
      <Card title="Hiển thị trên Google">
        <SearchPreview site={site} path={["blog", slug || "duong-dan"]} title={seoTitle} description={seoDescription} />
        <Field label="Tiêu đề Google" hint={<><Counter length={seoTitle.length} limit={TITLE_LIMIT} />{!draft.seoTitle && ". Để trống thì dùng tiêu đề bài."}</>}>
          {(props) => <input {...props} value={draft.seoTitle} placeholder={draft.title} maxLength={200} autoComplete="off" onChange={(event) => change({ seoTitle: event.target.value })} className={input} />}
        </Field>
        <Field label="Mô tả Google" hint={<><Counter length={seoDescription.length} limit={DESCRIPTION_LIMIT} />{!draft.seoDescription && ". Để trống thì dùng tóm tắt."}</>}>
          {(props) => <textarea {...props} rows={3} value={draft.seoDescription} placeholder={draft.excerpt || openingOf(draft.body)} maxLength={400} onChange={(event) => change({ seoDescription: event.target.value })} className={cn(input, "h-auto py-2.5 leading-6")} />}
        </Field>
        <Field label="Đường dẫn" error={errors.slug} hint={live && slug !== saved.slug ? "Bài đã đăng: đường dẫn cũ sẽ tự chuyển sang đường dẫn mới." : `${site.domain}/blog/${slug}`}>
          {(props) => <input {...props} value={draft.ownSlug ? draft.slug : slug} maxLength={120} autoComplete="off" spellCheck={false} onChange={(event) => change({ slug: event.target.value, ownSlug: event.target.value !== "" })} onBlur={() => draft.ownSlug && slug !== draft.slug && change({ slug })} className={input} />}
        </Field>
        <details>
          <summary className="cursor-pointer text-sm font-semibold text-neutral-800">Khi chia sẻ lên Facebook, Zalo</summary>
          <div className="mt-3"><SharePreview site={site} title={seoTitle} description={seoDescription} photo={draft.cover} /></div>
        </details>
      </Card>
    </>
  );

  const infoPanel = (
    <Card>
      <Field label="Chủ đề" error={errors.topic}>
        {(props) => (
          <select {...props} value={draft.topic} onChange={(event) => change({ topic: event.target.value })} className={input}>
            <option value="" disabled>Chọn chủ đề</option>
            {topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.label}</option>)}
          </select>
        )}
      </Field>
      <Field label="Ngày đăng" hint="Để trống thì lấy lúc bấm Đăng bài. Chọn giờ sắp tới để hẹn đăng.">
        {(props) => <input {...props} type="datetime-local" value={draft.date} onChange={(event) => change({ date: event.target.value })} className={input} />}
      </Field>
      <Field label="Tác giả" hint={`Tên thật giúp bài đáng tin hơn. Để trống thì ghi ${site.name}.`}>
        {(props) => <input {...props} value={draft.author} maxLength={80} autoComplete="off" onChange={(event) => change({ author: event.target.value })} className={input} />}
      </Field>
      <Field label="Tóm tắt" hint="Hiện ở trang tin tức. Để trống thì lấy đoạn mở đầu.">
        {(props) => <textarea {...props} rows={3} maxLength={300} value={draft.excerpt} onChange={(event) => change({ excerpt: event.target.value })} className={cn(input, "h-auto py-2.5 leading-6")} />}
      </Field>
      <div>
        <h3 className="mb-1.5 text-sm font-semibold text-neutral-800">Sản phẩm bên cạnh bài</h3>
        <ul className="mb-2 grid gap-1">
          {draft.products.map((productId) => (
            <li key={productId} className="flex items-center gap-2 text-sm leading-5">
              <span className="min-w-0 flex-1 truncate">{products.find((product) => product.id === productId)?.name ?? "Sản phẩm đã xóa hoặc đang ẩn"}</span>
              <button type="button" aria-label="Bỏ sản phẩm này" title="Bỏ" className={cn(iconButton, "size-9")} onClick={() => change({ products: draft.products.filter((other) => other !== productId) })}><X /></button>
            </li>
          ))}
        </ul>
        <button type="button" className={button("outline")} onClick={() => setDialog("products")}><Plus /> Chọn sản phẩm</button>
      </div>
      <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-neutral-700">
        <input type="checkbox" checked={draft.noindex} onChange={(event) => change({ noindex: event.target.checked })} className="mt-0.5 size-4 accent-[#212121]" />
        <span>Không cho Google hiện bài này<span className="block text-[13px] text-neutral-500">Chỉ dùng cho bài thông báo nội bộ hoặc bài trùng nội dung.</span></span>
      </label>
      {id !== null && <button type="button" className={button("outline", "justify-self-start text-[#c22121]")} onClick={() => setDialog("delete")}><Trash2 /> Xóa bài viết</button>}
    </Card>
  );

  return (
    <div className="-mx-4 -my-6 max-sm:pb-16 sm:-mx-6 lg:-mx-8 lg:-my-7">
      <div className="sticky top-0 z-20 flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 border-b border-neutral-200 bg-white px-4 py-1.5 max-lg:top-14 max-sm:fixed max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:gap-x-2 max-sm:border-t max-sm:border-b-0 max-sm:px-2 sm:px-6">
        <Link href="/admin/news" aria-label="Về danh sách bài viết" title="Về danh sách" className={iconButton}><ArrowLeft /></Link>
        <span className="text-sm font-semibold text-neutral-900 max-sm:sr-only">{status}</span>
        <p role="status" className={cn("min-w-0 flex-1 truncate text-sm max-sm:order-first max-sm:basis-full max-sm:px-2 max-sm:pt-1 max-sm:whitespace-normal max-sm:empty:hidden", message?.bad ? "text-[#c22121]" : "text-[#17643a]")}>{message?.text}{dirty && !message?.bad && <span className="text-neutral-500"> Có thay đổi chưa lưu</span>}</p>
        <button type="button" onClick={() => { setTab("seo"); document.getElementById("article-panel")?.scrollIntoView({ block: "start" }); }} className="cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-[#ff4545] max-sm:ml-auto"><ScoreBadge score={result.score} /></button>
        {id !== null && !live && <a href={`/admin/news/${id}/preview`} target="_blank" rel="noopener" title="Xem bản đã lưu gần nhất" className={button("outline", "h-10 max-sm:px-3")}><Eye /><span className="max-sm:sr-only">Xem thử</span></a>}
        {live && <a href={articleHref(saved)} target="_blank" rel="noopener" className={button("outline", "h-10 max-sm:px-3")}><ExternalLink /><span className="max-sm:sr-only">Xem bài</span></a>}
        <button type="button" disabled={pending} className={button("outline", "h-10 max-sm:px-3")} onClick={() => save(false)}>{saved?.published ? "Gỡ về nháp" : "Lưu nháp"}</button>
        <button type="button" disabled={pending} className={button("primary", "h-10 max-sm:px-3")} onClick={() => save(true)}>{pending ? "Đang lưu..." : saved?.published ? "Cập nhật" : draft.date && Date.parse(fromLocalTime(draft.date)) > now ? "Hẹn đăng" : "Đăng bài"}</button>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_390px]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
          {backup && (
            <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-[#fdf0d3] px-4 py-3 text-sm leading-5 text-[#5c3900]">
              <p className="min-w-0 flex-1">Trình duyệt này còn giữ một bản chưa lưu, từ {new Date(backup.time).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}.</p>
              <button type="button" className={button("primary", "h-10")} onClick={() => { setDraft(backup.draft); setVersion(version + 1); setDirty(true); setBackup(null); }}>Mở bản đó</button>
              <button type="button" className={button("outline", "h-10")} onClick={() => { writeBackup(id, null); setBackup(null); }}>Bỏ đi</button>
            </div>
          )}
          <section className={panel}>
            <div className="px-5 pt-5 pb-4 sm:px-7">
              <textarea
                aria-label="Tiêu đề bài viết"
                placeholder="Tiêu đề bài viết"
                rows={1}
                maxLength={200}
                value={draft.title}
                aria-invalid={Boolean(errors.title)}
                onChange={(event) => change({ title: event.target.value.replace(/\n/g, " ") })}
                className="field-sizing-content w-full resize-none bg-transparent font-[family-name:var(--font-montserrat)] text-[26px] leading-9 font-semibold text-neutral-900 outline-none placeholder:text-neutral-400"
              />
              {errors.title && <p role="alert" className="text-[13px] text-[#c22121]">{errors.title}</p>}
              <div className="mt-4"><CoverField label="Ảnh bìa" photo={draft.cover} error={errors.cover} hint={draft.cover ? undefined : "Ảnh ngang, rộng từ 1200 px là đẹp nhất. Nên đặt tên file có nghĩa, ví dụ khan-len-mau-be.jpg."} onChange={(cover) => change({ cover })} /></div>
            </div>
            {errors.body && <div className="px-5 pb-4 sm:px-7"><ErrorNote>{errors.body}</ErrorNote></div>}
            <div className="border-t border-neutral-200"><BodyEditor key={version} initial={draft.body} onChange={(body) => change({ body })} products={products} pages={pages} keyword={draft.keyword} title={draft.title} /></div>
          </section>
          <section className={cn(panel, "p-5 sm:px-7")}>
            <h2 className="text-[15px] font-semibold text-neutral-900">Câu hỏi thường gặp</h2>
            <p className="mt-1 mb-4 text-[13px] leading-5 text-neutral-600">Hiện ở cuối bài. Lấy câu hỏi thật của khách, hoặc ở phần “Mọi người cũng hỏi” của Google, rồi trả lời ngắn trong 2 đến 3 câu.</p>
            <ul className="grid gap-4">
              {draft.faq.map(({ key, question, answer }, i) => (
                <li key={key} className="flex gap-2">
                  <div className="grid min-w-0 flex-1 gap-2">
                    <input aria-label={`Câu hỏi ${i + 1}`} placeholder="Câu hỏi" maxLength={300} value={question} onChange={(event) => setQuestion(key, { question: event.target.value })} className={cn(input, "font-medium")} />
                    <textarea aria-label={`Trả lời câu ${i + 1}`} placeholder="Trả lời" rows={2} maxLength={3000} value={answer} onChange={(event) => setQuestion(key, { answer: event.target.value })} className={cn(input, "h-auto py-2.5 leading-6")} />
                  </div>
                  <button type="button" aria-label={`Xóa câu hỏi ${i + 1}`} title="Xóa" className={iconButton} onClick={() => change({ faq: draft.faq.filter((item) => item.key !== key) })}><Trash2 /></button>
                </li>
              ))}
            </ul>
            {errors.faq && <div className="mt-3"><ErrorNote>{errors.faq}</ErrorNote></div>}
            <button type="button" className={button("outline", "mt-4")} onClick={() => change({ faq: [...draft.faq, { key: Math.max(-1, ...draft.faq.map((item) => item.key)) + 1, question: "", answer: "" }] })}><Plus /> Thêm câu hỏi</button>
          </section>
        </div>

        <div id="article-panel" className="grid min-w-0 grid-cols-[minmax(0,1fr)] scroll-mt-32 gap-4 xl:sticky xl:top-[76px] xl:max-h-[calc(100dvh-92px)] xl:overflow-y-auto xl:overscroll-contain">
          <div role="tablist" aria-label="Thiết lập bài viết" className="grid grid-cols-2 rounded-md bg-neutral-200 p-1">
            {([["seo", "SEO"], ["info", "Thông tin bài"]] as const).map(([value, label]) => (
              <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)} className={cn("h-9 cursor-pointer rounded text-sm font-semibold text-neutral-600 focus-visible:outline-2 focus-visible:outline-[#ff4545]", tab === value && "bg-white text-neutral-900 shadow-sm")}>{label}</button>
            ))}
          </div>
          {tab === "seo" ? seoPanel : infoPanel}
        </div>
      </div>

      <Dialog open={dialog === "products"} title="Sản phẩm bên cạnh bài" onClose={() => setDialog(null)}>
        <div className="mt-3"><PickList label="Tìm sản phẩm" placeholder="Tìm sản phẩm" about={`${draft.keyword} ${draft.title}`} items={productItems(products)} chosen={new Set(draft.products.map(String))} onPick={(key) => change({ products: draft.products.includes(Number(key)) ? draft.products.filter((other) => other !== Number(key)) : [...draft.products, Number(key)] })} /></div>
        <div className="mt-4 flex justify-end"><button type="button" className={button()} onClick={() => setDialog(null)}>Xong</button></div>
      </Dialog>
      <Dialog open={dialog === "delete"} title="Xóa bài viết này?" onClose={() => setDialog(null)}>
        <p className="mb-3"><strong className="font-semibold text-neutral-900">{draft.title}</strong> sẽ biến mất khỏi trang tin tức. Không thể hoàn tác. Nếu chỉ muốn tạm giấu, hãy dùng “Gỡ về nháp”.</p>
        <ErrorNote>{deleting.error}</ErrorNote>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" autoFocus className={button("outline")} onClick={() => setDialog(null)}>Giữ lại</button>
          <button type="button" disabled={deleting.pending} className={button("danger")} onClick={() => id !== null && deleting.run(() => deleteArticle(id), () => { writeBackup(id, null); setDirty(false); router.replace("/admin/news"); })}>{deleting.pending ? "Đang xóa..." : "Xóa bài viết"}</button>
        </div>
      </Dialog>
    </div>
  );
}
