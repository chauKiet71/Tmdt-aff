import "server-only";
import { cache } from "react";
import type { Message } from "@/types/destry";
import { jsonStore } from "./json-store";

interface MessageData {
  messages: Message[];
  /** Id of the next message. */
  nextId: number;
}

const store = jsonStore<MessageData>("messages.json", { empty: () => ({ messages: [], nextId: 1 }) });

export const updateMessages = store.update;
/** The newest first, and the time they were read at. */
export const readInbox = cache(async () => ({ messages: (await store.read()).messages.toReversed(), now: Date.now() }));

const WINDOW = 10 * 60 * 1000;
const MAX_PER_ADDRESS = 5;
const shared = globalThis as typeof globalThis & { recentMessages?: { address: string; time: number }[] };

/** Whether this visitor has written too often. The address is only kept in memory, for ten minutes. */
export function tooManyMessages(address: string) {
  const now = Date.now();
  const recent = (shared.recentMessages = (shared.recentMessages ?? []).filter(({ time }) => time > now - WINDOW));
  if (recent.filter((other) => other.address === address).length >= MAX_PER_ADDRESS) return true;
  recent.push({ address, time: now });
  return false;
}
