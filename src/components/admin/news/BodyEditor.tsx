"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, ShoppingBag, Table, Trash2, Underline, Undo2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { photoSrc } from "@/components/sites/htmldemo-destry/catalog";
import { toPrice } from "@/components/sites/htmldemo-destry/money";
import { cleanHref } from "@/lib/destry/article-body";
import { cn } from "@/lib/utils";
import type { BodyNode, Product } from "@/types/destry";
import { button, input } from "../styles";
import { Dialog, ErrorNote } from "../ui";
import { articleExtensions } from "./extensions";
import { OUTLINES } from "./outlines";
import { PickList, type PickItem } from "./PickList";
import { PHOTO_TYPES, uploadNewsPhoto } from "./upload";
import "./editor.css";

interface BodyEditorProps {
  /** Read once; later changes go out through onChange only. */
  initial: BodyNode;
  onChange: (body: BodyNode) => void;
  products: Product[];
  /** Pages of the shop to link to. The key is the address. */
  pages: PickItem[];
  keyword: string;
  title: string;
}

interface ToolProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

function Tool({ label, active, disabled, onClick, children }: ToolProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Keeps the selection in the text.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn("flex h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded px-2 text-[13px] font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545] disabled:cursor-not-allowed disabled:opacity-30 [&_svg]:size-[18px]", active && "bg-neutral-900 text-white hover:bg-neutral-900 hover:text-white")}
    >
      {children}
    </button>
  );
}

const Divider = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-neutral-200" />;

function LinkForm({ editor, pages, about, onClose }: { editor: Editor; pages: PickItem[]; about: string; onClose: () => void }) {
  const current = editor.getAttributes("link") as { href?: string; nofollow?: boolean };
  const [typed, setTyped] = useState("");
  const [nofollow, setNofollow] = useState(current.nofollow === true);
  const address = /^(https?:|mailto:|tel:|\/|www\.)/i.test(typed.trim()) ? cleanHref(typed.trim().replace(/^www\./i, "https://www.")) : null;

  const apply = (href: string, label: string) => {
    const attrs = { href, nofollow: nofollow && /^https?:/.test(href) };
    const chain = editor.chain().focus();
    if (editor.state.selection.empty && !editor.isActive("link")) chain.insertContent({ type: "text", text: label, marks: [{ type: "link", attrs }] }).run();
    else chain.extendMarkRange("link").setMark("link", attrs).run();
    onClose();
  };

  return (
    <div className="mt-3">
      {current.href && (
        <p className="mb-3 flex items-center justify-between gap-3 rounded-md bg-neutral-100 py-1 pr-1 pl-3 text-sm">
          <span className="min-w-0 truncate">Đang tới {current.href}</span>
          <button type="button" className={button("outline", "h-9")} onClick={() => { editor.chain().focus().extendMarkRange("link").unsetMark("link").run(); onClose(); }}>Bỏ liên kết</button>
        </p>
      )}
      <PickList label="Tìm trang hoặc dán đường dẫn" placeholder="Tìm bài, sản phẩm, hoặc dán https://..." items={address ? [] : pages} about={about} onSearch={setTyped} onPick={(href) => apply(href, pages.find(({ key }) => key === href)!.label)} />
      {address && (
        <div className="mt-3 grid gap-3">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-5"><input type="checkbox" checked={nofollow} onChange={(event) => setNofollow(event.target.checked)} className="mt-0.5 size-4 accent-[#212121]" /> Đây là liên kết quảng cáo hoặc có hoa hồng (báo Google bằng nofollow)</label>
          <button type="button" className={button()} onClick={() => apply(address, address)}>Chèn liên kết này</button>
        </div>
      )}
    </div>
  );
}

export function BodyEditor({ initial, onChange, products, pages, keyword, title }: BodyEditorProps) {
  const [dialog, setDialog] = useState<"link" | "product" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const files = useRef<HTMLInputElement>(null);

  const insertPhotos = async (editor: Editor, chosen: File[]) => {
    if (chosen.length === 0) return;
    setUploading(true);
    const failed: string[] = [];
    const added: BodyNode[] = [];
    for (const file of chosen) {
      const result = await uploadNewsPhoto(file);
      if ("message" in result) failed.push(result.message);
      else added.push({ type: "photo", attrs: { ...result.photo } });
    }
    if (added.length > 0 && !editor.isDestroyed) {
      editor.chain().focus().insertContent(added).run();
      // Selecting a photo opens the fields for its description.
      editor.state.doc.descendants((node, at) => {
        if (node.attrs.name === added[0].attrs?.name) editor.commands.setNodeSelection(at);
      });
    }
    setProblems(failed);
    setUploading(false);
  };
  const photosOf = (data: DataTransfer | null) => [...(data?.files ?? [])].filter(({ type }) => type.startsWith("image/"));

  const editor = useEditor({
    extensions: articleExtensions(products),
    content: initial,
    // Tiptap waits for an effect in Next.js by default. This component is only ever drawn in the browser.
    immediatelyRender: true,
    // The editor's attributes have no prototype. React does not send such objects to the server; copies are ordinary.
    onUpdate: ({ editor: updated }) => onChange(structuredClone(updated.getJSON()) as BodyNode),
    editorProps: {
      attributes: { "aria-label": "Nội dung bài viết", role: "textbox", "aria-multiline": "true" },
      // Word puts a picture of the text next to the text itself; then the text is what was meant.
      handlePaste: (_view, event) => {
        const photos = event.clipboardData?.getData("text/html") ? [] : photosOf(event.clipboardData);
        if (photos.length === 0 || !editor) return false;
        void insertPhotos(editor, photos);
        return true;
      },
      handleDrop: (_view, event, _slice, moved) => {
        const photos = moved ? [] : photosOf(event.dataTransfer);
        if (photos.length === 0 || !editor) return false;
        event.preventDefault();
        void insertPhotos(editor, photos);
        return true;
      },
    },
  });
  const state = useEditorState({
    editor,
    selector: ({ editor: now }) => ({
      h2: now.isActive("heading", { level: 2 }),
      h3: now.isActive("heading", { level: 3 }),
      bold: now.isActive("bold"),
      italic: now.isActive("italic"),
      underline: now.isActive("underline"),
      link: now.isActive("link"),
      bullets: now.isActive("bulletList"),
      numbers: now.isActive("orderedList"),
      quote: now.isActive("blockquote"),
      table: now.isActive("table"),
      photo: now.isActive("photo") ? (now.getAttributes("photo") as { alt: string; caption: string }) : null,
      undo: now.can().undo(),
      redo: now.can().redo(),
      empty: now.isEmpty,
    }),
  });

  const run = () => editor.chain().focus();
  const heading = (level: 2 | 3, active: boolean) => (active ? run().setNode("paragraph").run() : run().setNode("heading", { level }).run());
  const about = `${keyword} ${title}`;

  return (
    <div>
      <div className="sticky top-14 z-10 border-b border-neutral-200 bg-white max-lg:top-[113px] max-sm:top-14">
        <div role="toolbar" aria-label="Định dạng" className="flex items-center overflow-x-auto px-2 py-1 [scrollbar-width:none]">
          <Tool label="Mục lớn (H2)" active={state.h2} onClick={() => heading(2, state.h2)}><Heading2 /></Tool>
          <Tool label="Mục nhỏ (H3)" active={state.h3} onClick={() => heading(3, state.h3)}><Heading3 /></Tool>
          <Divider />
          <Tool label="Đậm" active={state.bold} onClick={() => run().toggleBold().run()}><Bold /></Tool>
          <Tool label="Nghiêng" active={state.italic} onClick={() => run().toggleItalic().run()}><Italic /></Tool>
          <Tool label="Gạch chân" active={state.underline} onClick={() => run().toggleUnderline().run()}><Underline /></Tool>
          <Divider />
          <Tool label="Danh sách" active={state.bullets} onClick={() => run().toggleBulletList().run()}><List /></Tool>
          <Tool label="Danh sách đánh số" active={state.numbers} onClick={() => run().toggleOrderedList().run()}><ListOrdered /></Tool>
          <Tool label="Trích dẫn" active={state.quote} onClick={() => run().toggleBlockquote().run()}><Quote /></Tool>
          <Tool label="Bảng" active={state.table} disabled={state.table} onClick={() => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table /></Tool>
          <Divider />
          <Tool label="Liên kết" active={state.link} onClick={() => setDialog("link")}><Link2 /> Liên kết</Tool>
          <Tool label="Ảnh" disabled={uploading} onClick={() => files.current?.click()}><ImagePlus /> {uploading ? "Đang tải..." : "Ảnh"}</Tool>
          <Tool label="Sản phẩm" onClick={() => setDialog("product")}><ShoppingBag /> Sản phẩm</Tool>
          <Divider />
          <Tool label="Hoàn tác" disabled={!state.undo} onClick={() => run().undo().run()}><Undo2 /></Tool>
          <Tool label="Làm lại" disabled={!state.redo} onClick={() => run().redo().run()}><Redo2 /></Tool>
        </div>
        {state.table && (
          <div role="toolbar" aria-label="Sửa bảng" className="flex items-center overflow-x-auto border-t border-neutral-100 px-2 [scrollbar-width:none]">
            <Tool label="Thêm dòng" onClick={() => run().addRowAfter().run()}>Thêm dòng</Tool>
            <Tool label="Thêm cột" onClick={() => run().addColumnAfter().run()}>Thêm cột</Tool>
            <Tool label="Xóa dòng" onClick={() => run().deleteRow().run()}>Xóa dòng</Tool>
            <Tool label="Xóa cột" onClick={() => run().deleteColumn().run()}>Xóa cột</Tool>
            <Tool label="Xóa bảng" onClick={() => run().deleteTable().run()}>Xóa bảng</Tool>
          </div>
        )}
        {state.photo && (
          <div className="flex flex-wrap items-center gap-2 border-t border-neutral-100 px-3 py-2">
            <input aria-label="Mô tả ảnh" placeholder="Trong ảnh có gì? (cho Google)" maxLength={250} value={state.photo.alt} onChange={(event) => editor.commands.updateAttributes("photo", { alt: event.target.value })} className={cn(input, "h-10 min-w-48 flex-1 text-sm", !state.photo.alt && "border-[#d92d2d]")} />
            <input aria-label="Chú thích dưới ảnh" placeholder="Chú thích dưới ảnh (không bắt buộc)" maxLength={300} value={state.photo.caption} onChange={(event) => editor.commands.updateAttributes("photo", { caption: event.target.value })} className={cn(input, "h-10 min-w-48 flex-1 text-sm")} />
            <Tool label="Xóa ảnh" onClick={() => run().deleteSelection().run()}><Trash2 /></Tool>
          </div>
        )}
      </div>
      <input ref={files} type="file" accept={PHOTO_TYPES} multiple hidden onChange={(event) => { void insertPhotos(editor, [...(event.target.files ?? [])]); event.target.value = ""; }} />
      {problems.length > 0 && <div className="px-5 pt-4"><ErrorNote>{problems.map((problem) => <span key={problem} className="block">{problem}</span>)}</ErrorNote></div>}
      <EditorContent editor={editor} className="article-editor" />
      {state.empty && (
        <div className="border-t border-neutral-100 px-5 py-4 sm:px-7">
          <p className="mb-2 text-sm text-neutral-600">Chưa biết bắt đầu từ đâu? Chọn một dàn ý có sẵn:</p>
          <div className="flex flex-wrap gap-2">
            {OUTLINES.map(({ id, label, hint, make }) => (
              <button key={id} type="button" onClick={() => { editor.commands.setContent({ type: "doc", content: make(keyword.trim() || "từ khóa") }, { emitUpdate: true }); editor.commands.focus("start"); }} className="cursor-pointer rounded-md border border-neutral-300 bg-white px-3 py-2 text-left text-sm font-medium text-neutral-900 hover:border-neutral-900 focus-visible:outline-2 focus-visible:outline-[#ff4545]">
                {label}<span className="block text-[13px] font-normal text-neutral-500">{hint}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <Dialog open={dialog !== null} title={dialog === "product" ? "Chèn sản phẩm vào bài" : "Chèn liên kết"} onClose={() => setDialog(null)}>
        {dialog === "link" && <LinkForm editor={editor} pages={pages} about={about} onClose={() => setDialog(null)} />}
        {dialog === "product" && (
          <div className="mt-3">
            <PickList label="Tìm sản phẩm" placeholder="Tìm sản phẩm" about={about} items={products.map(({ id, name, price, photos }) => ({ key: String(id), label: name, note: toPrice(price), photo: photoSrc(photos[0], "small-product") }))} onPick={(id) => { run().insertContent({ type: "product", attrs: { id: Number(id) } }).run(); setDialog(null); }} />
          </div>
        )}
      </Dialog>
    </div>
  );
}
