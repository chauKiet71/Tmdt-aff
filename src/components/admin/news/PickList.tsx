"use client";

import { Check, Search } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { slugify } from "@/components/sites/htmldemo-destry/catalog";
import { cn } from "@/lib/utils";
import { input } from "../styles";

export interface PickItem {
  key: string;
  label: string;
  note?: string;
  photo?: string;
}

interface PickListProps {
  label: string;
  placeholder: string;
  items: PickItem[];
  chosen?: ReadonlySet<string>;
  onPick: (key: string) => void;
  /** What was typed, for lists that also take a new value. */
  onSearch?: (text: string) => void;
  /** Items that share words with this come first. */
  about?: string;
}

const LIMIT = 30;
/** With their tone marks: without them "nữ" (woman) is also "nụ" (bud). */
const wordsIn = (text: string) => text.normalize("NFC").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 1);
const countWords = (words: string[]) => words.reduce((counts, word) => counts.set(word, (counts.get(word) ?? 0) + 1), new Map<string, number>());

/** Counts the words an item shares with the topic. A word that many items have says little; one the topic repeats says more. */
function matcher(items: PickItem[], about: string) {
  const topic = countWords(wordsIn(about));
  const seen = countWords(items.flatMap(({ label }) => [...new Set(wordsIn(label))]));
  return ({ label }: PickItem) => [...new Set(wordsIn(label))].reduce((sum, word) => sum + (topic.get(word) ?? 0) * Math.log((items.length + 1) / (seen.get(word) ?? 1)), 0);
}

export function PickList({ label, placeholder, items, chosen, onPick, onSearch, about = "" }: PickListProps) {
  const [search, setSearch] = useState("");
  const words = slugify(search).split("-").filter(Boolean);
  const matchOf = matcher(items, about);
  const found = items
    .filter(({ label: name }) => words.every((word) => slugify(name).includes(word)))
    .map((item) => ({ item, match: matchOf(item) }))
    .toSorted((a, b) => b.match - a.match)
    .slice(0, LIMIT);
  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-3.5 left-3 size-4 text-neutral-400" />
        <input type="search" autoFocus aria-label={label} placeholder={placeholder} value={search} onChange={(event) => { setSearch(event.target.value); onSearch?.(event.target.value); }} className={cn(input, "pl-9")} />
      </div>
      <ul className="mt-2 h-64 overflow-y-auto overscroll-contain">
        {found.map(({ item: { key, label: name, note, photo } }) => (
          <li key={key}>
            <button type="button" onClick={() => onPick(key)} aria-pressed={chosen ? chosen.has(key) : undefined} className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded px-2 py-1.5 text-left hover:bg-neutral-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff4545]">
              {photo && <Image src={photo} alt="" width={36} height={36} unoptimized className="size-9 shrink-0 rounded border border-neutral-200 object-cover" />}
              <span className="min-w-0 flex-1 text-sm leading-5 text-neutral-900"><span className="line-clamp-2">{name}</span>{note && <span className="block text-[13px] text-neutral-500">{note}</span>}</span>
              {chosen?.has(key) && <Check className="size-4 shrink-0 text-[#1c7a3f]" />}
            </button>
          </li>
        ))}
        {found.length === 0 && <li className="px-2 py-6 text-center text-sm text-neutral-500">Không tìm thấy.</li>}
      </ul>
    </div>
  );
}
