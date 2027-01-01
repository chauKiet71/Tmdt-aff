"use client";

import { ArrowDown, ArrowLeft, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { deleteTopic, moveTopic, saveTopic } from "@/app/admin/news-actions";
import { cn } from "@/lib/utils";
import type { Topic } from "@/types/destry";
import { button, heading, iconButton, input, panel } from "../styles";
import { Dialog, ErrorNote, Field } from "../ui";
import { useAction } from "../use-action";

function TopicForm({ topic, onClose }: { topic?: Topic; onClose: () => void }) {
  const { pending, error, run } = useAction();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(() => saveTopic(topic?.id ?? null, String(form.get("label")), String(form.get("description"))), onClose);
  };
  return (
    <form onSubmit={submit} noValidate className="mt-4 grid gap-4">
      <Field label="Tên" error={error}>
        {(props) => <input {...props} name="label" defaultValue={topic?.label} maxLength={60} autoFocus autoComplete="off" className={input} />}
      </Field>
      <Field label="Giới thiệu" hint="Hiện đầu trang chủ đề và trên Google. Viết 1 đến 2 câu.">
        {(props) => <textarea {...props} name="description" defaultValue={topic?.description} rows={3} maxLength={300} className={cn(input, "h-auto py-2.5 leading-6")} />}
      </Field>
      <div className="flex justify-end gap-2">
        <button type="button" className={button("outline")} onClick={onClose}>Hủy</button>
        <button disabled={pending} className={button()}>{pending ? "Đang lưu..." : "Lưu"}</button>
      </div>
    </form>
  );
}

function DeleteForm({ topic, topics, count, onClose }: { topic: Topic; topics: Topic[]; count: number; onClose: () => void }) {
  const { pending, error, run } = useAction();
  const [moveTo, setMoveTo] = useState("");
  return (
    <>
      <p><strong className="font-semibold text-neutral-900">{topic.label}</strong> sẽ bị xóa. Không thể hoàn tác.</p>
      {count > 0 && (
        <div className="mt-4">
          <Field label={`Chuyển ${count} bài sang`}>
            {(props) => (
              <select {...props} value={moveTo} onChange={(event) => setMoveTo(event.target.value)} className={input}>
                <option value="" disabled>Chọn chủ đề</option>
                {topics.filter(({ id }) => id !== topic.id).map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            )}
          </Field>
        </div>
      )}
      <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" autoFocus className={button("outline")} onClick={onClose}>Giữ lại</button>
        <button type="button" disabled={pending || (count > 0 && !moveTo)} className={button("danger")} onClick={() => run(() => deleteTopic(topic.id, moveTo || null), onClose)}>{pending ? "Đang xóa..." : count > 0 ? "Chuyển và xóa" : "Xóa"}</button>
      </div>
    </>
  );
}

export function TopicManager({ topics, counts }: { topics: Topic[]; counts: Record<string, number> }) {
  const [editing, setEditing] = useState<{ topic?: Topic } | null>(null);
  const [removing, setRemoving] = useState<Topic | null>(null);
  const { pending, error, run } = useAction();
  return (
    <div className="max-w-4xl">
      <Link href="/admin/news" className="mb-3 inline-flex h-9 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900"><ArrowLeft className="size-4" /> Tất cả bài viết</Link>
      <div className="mb-2 flex items-center justify-between gap-4">
        <h1 className={cn(heading, "text-2xl")}>Chủ đề</h1>
        <button type="button" className={button()} onClick={() => setEditing({})}><Plus /> Thêm chủ đề</button>
      </div>
      <p className="mb-5 max-w-2xl text-[15px] leading-6 text-neutral-600">Menu Tin tức của cửa hàng theo đúng thứ tự này. Mỗi chủ đề có một trang riêng trên Google; chủ đề chưa có bài thì chưa hiện.</p>
      <div className="mb-4 empty:hidden">{error && <ErrorNote>{error}</ErrorNote>}</div>
      <ul className={cn(panel, "divide-y divide-neutral-100")}>
        {topics.map((topic, i) => (
          <li key={topic.id} className="flex items-center gap-3 py-2 pr-2 pl-4">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium text-neutral-900">{topic.label} <Link href={`/admin/news?chu-de=${topic.id}`} className="ml-1 text-[13px] font-normal whitespace-nowrap text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline">{counts[topic.id] ?? 0} bài</Link></p>
              <p className="text-[13px] leading-5 text-neutral-500">{topic.description ?? "Chưa có giới thiệu"}</p>
            </div>
            <div className="flex shrink-0">
              <button type="button" className={iconButton} disabled={pending || i === 0} aria-label={`Đưa ${topic.label} lên`} title="Đưa lên" onClick={() => run(() => moveTopic(topic.id, -1))}><ArrowUp /></button>
              <button type="button" className={iconButton} disabled={pending || i === topics.length - 1} aria-label={`Đưa ${topic.label} xuống`} title="Đưa xuống" onClick={() => run(() => moveTopic(topic.id, 1))}><ArrowDown /></button>
              <button type="button" className={iconButton} aria-label={`Sửa ${topic.label}`} title="Sửa" onClick={() => setEditing({ topic })}><Pencil /></button>
              <button type="button" className={cn(iconButton, "hover:text-[#d92d2d]")} disabled={topics.length < 2} aria-label={`Xóa ${topic.label}`} title="Xóa" onClick={() => setRemoving(topic)}><Trash2 /></button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={editing !== null} title={editing?.topic ? "Sửa chủ đề" : "Thêm chủ đề"} onClose={() => setEditing(null)}>
        {editing && <TopicForm topic={editing.topic} onClose={() => setEditing(null)} />}
      </Dialog>
      <Dialog open={removing !== null} title="Xóa chủ đề này?" onClose={() => setRemoving(null)}>
        {removing && <DeleteForm topic={removing} topics={topics} count={counts[removing.id] ?? 0} onClose={() => setRemoving(null)} />}
      </Dialog>
    </div>
  );
}
