import { stateOf, type CheckState } from "@/lib/destry/seo";
import { cn } from "@/lib/utils";

export const STATE_COLORS: Record<CheckState, string> = {
  good: "bg-[#e6f4ea] text-[#17643a]",
  fair: "bg-[#fdf0d3] text-[#7a4b00]",
  bad: "bg-[#fde8e8] text-[#a81f1f]",
};
export const STATE_NAMES: Record<CheckState, string> = { good: "Tốt", fair: "Tạm được", bad: "Cần sửa" };

export function ScoreBadge({ score, className }: { score: number; className?: string }) {
  const state = stateOf(score);
  return <span title={`Điểm SEO ${score}/100: ${STATE_NAMES[state].toLowerCase()}`} className={cn("inline-flex h-7 min-w-10 items-center justify-center rounded px-2 text-sm font-semibold tabular-nums", STATE_COLORS[state], className)}>{score}</span>;
}
