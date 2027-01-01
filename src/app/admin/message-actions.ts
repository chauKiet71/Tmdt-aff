"use server";

import { saverOf, type Result } from "@/lib/destry/admin-save";
import { ChangeError } from "@/lib/destry/json-store";
import { updateMessages } from "@/lib/destry/message-store";

const save = saverOf(updateMessages, "/admin");

export async function markMessage(id: number, read: boolean): Promise<Result> {
  return save(({ messages }) => {
    const message = messages.find((other) => other.id === id);
    if (!message) throw new ChangeError("Tin nhắn này đã bị xóa.");
    message.read = read || undefined;
    return {};
  });
}

export async function deleteMessage(id: number): Promise<Result> {
  return save((data) => {
    data.messages = data.messages.filter((other) => other.id !== id);
    return {};
  });
}
