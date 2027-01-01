import "server-only";
import { appendFile, readFile } from "node:fs/promises";
import { cache } from "react";
import type { BuyClick } from "@/types/destry";
import { dataPath } from "./data-dir";

/** One click per line, so adding one never rewrites the others. Each starts its own line, in case the one before it was cut off. */
const FILE = "clicks.jsonl";

export const recordClick = (click: BuyClick) => appendFile(dataPath(FILE), `\n${JSON.stringify(click)}`);

/** Every click, and the time they were read at. */
export const readClicks = cache(async (): Promise<{ clicks: BuyClick[]; now: number }> => {
  const text = await readFile(dataPath(FILE), "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  const clicks = text.split("\n").flatMap((line): BuyClick[] => {
    try {
      return line ? [JSON.parse(line)] : [];
    } catch {
      // Half a line, from a server that stopped while writing it.
      return [];
    }
  });
  return { clicks, now: Date.now() };
});

const REPEAT = 5 * 1000;
const WINDOW = 60 * 1000;
const MAX_PER_ADDRESS = 60;
const shared = globalThis as typeof globalThis & { recentClicks?: { address: string; agent: string; product: number; time: number }[] };

/** Whether to count this click: not one made again right away, nor one of a flood. The address is only kept in memory, for a minute. */
export function isNewClick(address: string, agent: string, product: number) {
  const now = Date.now();
  const recent = (shared.recentClicks = (shared.recentClicks ?? []).filter(({ time }) => time > now - WINDOW));
  const own = recent.filter((click) => click.address === address);
  if (own.length >= MAX_PER_ADDRESS) return false;
  if (own.some((click) => click.agent === agent && click.product === product && click.time > now - REPEAT)) return false;
  recent.push({ address, agent, product, time: now });
  return true;
}
