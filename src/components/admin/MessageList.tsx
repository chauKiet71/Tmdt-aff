"use client";

import { ChevronDown, Mail, MailOpen, Trash2 } from "lucide-react";
import { useState } from "react";
import { deleteMessage, markMessage } from "@/app/admin/message-actions";
import { cn } from "@/lib/utils";
import type { Message } from "@/types/destry";
import { button, heading, panel } from "./styles";
import { Dialog, ErrorNote } from "./ui";
import { useAction } from "./use-action";

const PAGE_SIZE = 30;

interface ListedMessage extends Message {
  /** Its time, written for people. */
  when: string;
}

const replyHref = ({ email, subject }: Message) => `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent(`Re: ${subject}`)}`;

export function MessageList({ messages }: { messages: ListedMessage[] }) {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [opened, setOpened] = useState<number | null>(null);
  const [removing, setRemoving] = useState<ListedMessage | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const marking = useAction();
  const deleting = useAction();

  const unread = messages.filter(({ read }) => !read);
  // The open message stays in the list of unread ones while it is being read.
  const found = unreadOnly ? messages.filter(({ id, read }) => !read || id === opened) : messages;
  const toggle = ({ id, read }: ListedMessage) => {
    setOpened(opened === id ? null : id);
    if (opened !== id && !read) marking.run(() => markMessage(id, true));
  };

  return (
    <div className="max-w-4xl">
      <h1 className={cn(heading, "text-2xl")}>Tin nhắn</h1>
      <p className="mt-1 mb-4 text-[15px] text-neutral-600">Khách gửi từ trang Liên hệ. Hãy trả lời qua email của khách.</p>

      <div role="group" aria-label="Lọc tin nhắn" className="mb-4 flex gap-5 shadow-[inset_0_-1px_var(--color-neutral-300)]">
        {[{ label: "Tất cả", only: false, count: messages.length }, { label: "Chưa đọc", only: true, count: unread.length }].map(({ label, only, count }) => (
          <button key={label} type="button" aria-pressed={only === unreadOnly} onClick={() => { setUnreadOnly(only); setOpened(null); setLimit(PAGE_SIZE); }} className={cn("flex h-11 cursor-pointer items-center gap-2 border-b-2 border-transparent text-[15px] text-neutral-600 hover:text-neutral-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545]", only === unreadOnly && "border-[#ff4545] font-semibold text-neutral-900")}>
            {label}<span className="text-[13px] font-medium text-neutral-500 tabular-nums">{count}</span>
          </button>
        ))}
      </div>
      <div className="mb-4 empty:hidden">{marking.error && <ErrorNote>{marking.error}</ErrorNote>}</div>

      {found.length === 0 ? (
        <p className={cn(panel, "px-4 py-14 text-center text-neutral-500")}>{messages.length === 0 ? "Chưa có tin nhắn nào." : "Bạn đã đọc hết tin nhắn."}</p>
      ) : (
        <ul className={cn(panel, "divide-y divide-neutral-100 overflow-hidden")}>
          {found.slice(0, limit).map((message) => {
            const { id, name, email, subject, text, read, when } = message;
            const open = opened === id;
            return (
              <li key={id}>
                <button type="button" aria-expanded={open} onClick={() => toggle(message)} className="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545]">
                  <span className={cn("mt-2 size-2 shrink-0 rounded-full", !read && "bg-[#ff4545]")}>{!read && <span className="sr-only">Chưa đọc</span>}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className={cn("truncate text-[15px] text-neutral-900", !read && "font-semibold")}>{name}</span>
                      <span className="shrink-0 text-[13px] text-neutral-500 tabular-nums">{when}</span>
                    </span>
                    <span className={cn("block text-[15px] leading-6 text-neutral-700", open ? "break-words" : "truncate", !read && "font-medium text-neutral-900")}>{subject}</span>
                    {!open && <span className="block truncate text-[13px] leading-5 text-neutral-500">{text}</span>}
                  </span>
                  <ChevronDown className={cn("mt-1 size-4 shrink-0 text-neutral-400 transition-transform", open && "rotate-180")} />
                </button>
                {open && (
                  <div className="px-4 pb-4 pl-9">
                    <p className="mb-3 text-sm break-all text-neutral-600">{email}</p>
                    <p className="mb-4 text-[15px] leading-6 break-words whitespace-pre-wrap text-neutral-900">{text}</p>
                    <div className="flex flex-wrap gap-2">
                      <a href={replyHref(message)} className={button()}><Mail /> Trả lời qua email</a>
                      <button type="button" disabled={marking.pending} className={button("outline")} onClick={() => marking.run(() => markMessage(id, false), () => setOpened(null))}><MailOpen /> Đánh dấu chưa đọc</button>
                      <button type="button" className={button("outline", "hover:border-[#d92d2d] hover:text-[#d92d2d]")} onClick={() => setRemoving(message)}><Trash2 /> Xóa</button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {found.length > limit && <button type="button" className={button("outline", "mt-4 w-full")} onClick={() => setLimit(limit + PAGE_SIZE)}>Xem thêm {Math.min(PAGE_SIZE, found.length - limit)} tin nhắn</button>}

      <Dialog open={removing !== null} title="Xóa tin nhắn này?" onClose={() => setRemoving(null)}>
        <p>Tin nhắn của <strong className="font-semibold text-neutral-900">{removing?.name}</strong> sẽ bị xóa. Không thể hoàn tác.</p>
        <div className="mt-4"><ErrorNote>{deleting.error}</ErrorNote></div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" autoFocus className={button("outline")} onClick={() => setRemoving(null)}>Giữ lại</button>
          <button type="button" disabled={deleting.pending} className={button("danger")} onClick={() => deleting.run(() => deleteMessage(removing!.id), () => { setRemoving(null); setOpened(null); })}>{deleting.pending ? "Đang xóa..." : "Xóa tin nhắn"}</button>
        </div>
      </Dialog>
    </div>
  );
}
