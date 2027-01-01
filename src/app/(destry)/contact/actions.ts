"use server";

import { headers } from "next/headers";
import { ChangeError } from "@/lib/destry/json-store";
import { tooManyMessages, updateMessages } from "@/lib/destry/message-store";

const LIMITS = { name: 100, email: 200, subject: 200, text: 5000 };
/** Keeps the file small if somebody floods the form from many addresses. */
const MAX_STORED = 5000;

export type Sent = { ok: true } | { ok: false; message: string };

/** Open to everybody: the contact form. The message goes to the admin's "Tin nhắn". */
export async function sendMessage(form: FormData): Promise<Sent> {
  const read = (key: string) => String(form.get(key) ?? "").trim();
  // Hidden from people, so only a program fills it in. It is told that all went well.
  if (read("fax")) return { ok: true };

  const message = { name: read("name"), email: read("email"), subject: read("subject"), text: read("message") };
  if (Object.values(message).some((value) => !value)) return { ok: false, message: "Vui lòng điền đủ các ô." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.email)) return { ok: false, message: "Địa chỉ email chưa đúng." };
  if ((Object.keys(LIMITS) as (keyof typeof LIMITS)[]).some((key) => message[key].length > LIMITS[key])) return { ok: false, message: "Nội dung quá dài. Vui lòng viết ngắn lại." };

  // The last address is the one our own proxy saw; those before it can be made up.
  const address = (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
  if (tooManyMessages(address)) return { ok: false, message: "Bạn đã gửi nhiều tin liên tiếp. Vui lòng thử lại sau ít phút hoặc gọi cho cửa hàng." };
  try {
    await updateMessages((data) => {
      if (data.messages.length >= MAX_STORED) throw new ChangeError("The inbox is full.");
      data.messages.push({ id: data.nextId++, time: Date.now(), ...message });
    });
    return { ok: true };
  } catch (error) {
    console.error("Could not keep the message", error);
    return { ok: false, message: "Chưa gửi được tin nhắn. Vui lòng gọi điện hoặc gửi email cho cửa hàng." };
  }
}
