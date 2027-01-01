import { Check as CheckIcon, Minus, X } from "lucide-react";
import type { Check, CheckState, SeoResult } from "@/lib/destry/seo";
import { stateOf } from "@/lib/destry/seo";
import { cn } from "@/lib/utils";
import { STATE_COLORS, STATE_NAMES } from "./ScoreBadge";

const GROUPS: { id: Check["group"]; label: string }[] = [
  { id: "keyword", label: "Từ khóa" },
  { id: "content", label: "Nội dung" },
  { id: "page", label: "Hiển thị trên Google" },
];
const ORDER: Record<CheckState, number> = { bad: 0, fair: 1, good: 2 };
const ICONS = { good: CheckIcon, fair: Minus, bad: X };

function Item({ check: { state, label, advice } }: { check: Check }) {
  const Icon = ICONS[state];
  return (
    <li className="flex gap-2.5 py-1.5">
      <span className={cn("mt-px flex size-[18px] shrink-0 items-center justify-center rounded-full", STATE_COLORS[state])}><Icon className="size-3" strokeWidth={3} /><span className="sr-only">{STATE_NAMES[state]}:</span></span>
      <span className="min-w-0 text-sm leading-5 break-words text-neutral-800">{label}{advice && <span className="mt-0.5 block text-[13px] leading-[18px] text-neutral-600">{advice}</span>}</span>
    </li>
  );
}

export function SeoChecks({ result: { score, checks, words, minutes } }: { result: SeoResult }) {
  const state = stateOf(score);
  const left = checks.filter((check) => check.state !== "good").length;
  return (
    <div>
      <div className="flex items-center gap-4">
        <span className={cn("flex size-16 shrink-0 items-center justify-center rounded-full text-2xl font-semibold tabular-nums", STATE_COLORS[state])}>{score}</span>
        <p className="text-sm leading-5 text-neutral-600"><strong className="block text-[15px] font-semibold text-neutral-900">{left === 0 ? "Đã đạt mọi mục" : `Còn ${left} mục có thể cải thiện`}</strong>{words.toLocaleString("vi-VN")} chữ, đọc khoảng {minutes} phút</p>
      </div>
      {GROUPS.map(({ id, label }) => {
        const own = checks.filter(({ group }) => group === id).toSorted((a, b) => ORDER[a.state] - ORDER[b.state] || b.weight - a.weight);
        const open = own.filter((check) => check.state !== "good");
        const done = own.filter((check) => check.state === "good");
        return (
          <section key={id} className="mt-5">
            <h3 className="mb-1 flex justify-between text-sm font-semibold text-neutral-900">{label}<span className="font-normal text-neutral-500 tabular-nums">{done.length}/{own.length}</span></h3>
            <ul>{open.map((check) => <Item key={check.id} check={check} />)}</ul>
            {done.length > 0 && (
              <details>
                <summary className="flex h-9 w-fit cursor-pointer items-center text-[13px] text-neutral-600 underline underline-offset-2 hover:text-neutral-900">{done.length} mục đã tốt</summary>
                <ul>{done.map((check) => <Item key={check.id} check={check} />)}</ul>
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}
