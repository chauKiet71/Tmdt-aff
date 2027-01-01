"use client";

import { useState, useTransition, type ReactNode } from "react";
import { changeField, type Result } from "@/app/admin/actions";
import type { QuickField } from "@/lib/destry/product-input";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types/destry";
import { GroupOptions } from "./GroupOptions";

/** An action that answers with a message instead of failing when the server cannot be reached. */
export async function attempt<T>(action: Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await action;
  } catch {
    return { ok: false, message: "Chưa lưu được vì mất kết nối tới máy chủ. Hãy thử lại." };
  }
}

interface QuickTextProps {
  id: number;
  field: QuickField;
  /** What the field is, for screen readers. */
  label: string;
  value: string;
  numeric?: boolean;
  /** How the value looks while it is not being edited. */
  children: ReactNode;
}

/** A cell that turns into a field when clicked. Enter or leaving it saves, Escape puts the old value back. */
export function QuickText({ id, field, label, value, numeric, children }: QuickTextProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  /** After Enter or Escape the focus goes back to the cell; after a click elsewhere it stays there. */
  const [focusBack, setFocusBack] = useState(false);

  const stop = () => {
    setDraft(null);
    setError("");
  };
  const commit = () => {
    if (draft === null || pending) return;
    if (draft.trim() === value) return stop();
    start(async () => {
      const result = await attempt(changeField(id, field, draft));
      if (result.ok) stop();
      else setError(result.message);
    });
  };

  if (draft === null) {
    return (
      <button
        type="button"
        autoFocus={focusBack}
        aria-label={`Sửa ${label}: ${value || "chưa có"}`}
        title="Bấm để sửa"
        onClick={() => { setDraft(value); setFocusBack(false); }}
        className={cn("block min-h-9 w-full cursor-text rounded border border-transparent px-2 py-1.5 leading-5 transition-colors hover:border-neutral-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#ff4545]", numeric ? "text-right tabular-nums" : "text-left")}
      >
        {children}
      </button>
    );
  }
  return (
    <>
      <input
        autoFocus
        value={draft}
        readOnly={pending}
        aria-label={label}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `error-${id}-${field}` : undefined}
        inputMode={numeric ? "numeric" : undefined}
        autoComplete="off"
        onFocus={(event) => event.target.select()}
        onChange={(event) => { setDraft(event.target.value); setError(""); }}
        onBlur={() => { setFocusBack(false); commit(); }}
        onKeyDown={(event) => {
          // Enter also confirms a word while typing Vietnamese with some keyboards.
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter") { setFocusBack(true); commit(); }
          if (event.key === "Escape" && !pending) { setFocusBack(true); stop(); }
        }}
        className={cn("h-9 w-full rounded border border-neutral-900 bg-white px-2 text-[15px] text-neutral-900 ring-2 ring-neutral-900/10 outline-none read-only:opacity-60 aria-invalid:border-[#d92d2d]", numeric && "text-right tabular-nums")}
      />
      {error && <span id={`error-${id}-${field}`} role="alert" className="mt-1 block text-left text-[13px] leading-[18px] whitespace-normal text-[#c22121]">{error}</span>}
    </>
  );
}

interface QuickChoiceProps {
  product: Product;
  onError: (message: string) => void;
}

/** Shows the new choice at once, and the old one again if it could not be saved. */
function useChoice(id: number, field: QuickField, current: string, onError: (message: string) => void) {
  const [chosen, setChosen] = useState(current);
  const [pending, start] = useTransition();
  const choose = (value: string) => {
    setChosen(value);
    start(async () => {
      const result = await attempt(changeField(id, field, value));
      if (!result.ok) onError(result.message);
    });
  };
  return { value: pending ? chosen : current, pending, choose };
}

export function QuickGroup({ product, categories, onError }: QuickChoiceProps & { categories: Category[] }) {
  const { value, pending, choose } = useChoice(product.id, "group", product.group, onError);
  return (
    <select aria-label={`Nhóm của ${product.name}`} value={value} aria-busy={pending} onChange={(event) => choose(event.target.value)} className="h-9 w-full cursor-pointer rounded border border-transparent bg-transparent px-1 text-[15px] text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#ff4545]">
      <GroupOptions categories={categories} />
    </select>
  );
}

export function QuickStatus({ product, onError }: QuickChoiceProps) {
  const { value, pending, choose } = useChoice(product.id, "hidden", product.hidden ? "1" : "", onError);
  const on = value === "";
  return (
    <button type="button" role="switch" aria-checked={on} aria-busy={pending} aria-label={`Hiện ${product.name} trên cửa hàng`} onClick={() => !pending && choose(on ? "1" : "")} className="group flex h-9 cursor-pointer items-center gap-2 rounded text-[13px] whitespace-nowrap text-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4545]">
      <span className={cn("flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors", on ? "bg-[#1c7a3f]" : "bg-neutral-400")}>
        <span className={cn("size-4 rounded-full bg-white transition-transform", on && "translate-x-4")} />
      </span>
      {on ? "Đang bán" : "Đang ẩn"}
    </button>
  );
}
