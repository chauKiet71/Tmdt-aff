"use client";

import { useState, useTransition, type FormEvent } from "react";
import { sendMessage, type Sent } from "@/app/(destry)/contact/actions";
import { reveal } from "./reveal-props";

const FAILED: Sent = { ok: false, message: "Chưa gửi được vì mất kết nối. Vui lòng thử lại." };

export function ContactForm() {
  const [pending, start] = useTransition();
  const [sent, setSent] = useState<Sent | null>(null);

  // Not the form's action: that would empty the form even when the message could not be sent.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    start(async () => {
      const result = await sendMessage(new FormData(form)).catch(() => FAILED);
      if (result.ok) form.reset();
      setSent(result);
    });
  };

  return (
    <form className="contact-form" onSubmit={submit} onInput={() => setSent(null)}>
      <div {...reveal("up", 300)}><input type="text" name="name" required maxLength={100} autoComplete="name" aria-label="Họ tên" placeholder="Họ tên *" /></div>
      <div {...reveal("up", 400)}><input type="email" name="email" required maxLength={200} autoComplete="email" aria-label="Email" placeholder="Email *" /></div>
      <div className="wide" {...reveal("up", 300)}><input type="text" name="subject" required maxLength={200} aria-label="Tiêu đề" placeholder="Tiêu đề *" /></div>
      <div className="wide" {...reveal("up", 400)}><textarea name="message" required maxLength={5000} aria-label="Nội dung" placeholder="Nội dung *" /></div>
      {/* Only programs that send spam fill this in. */}
      <div hidden><input type="text" name="fax" tabIndex={-1} autoComplete="off" /></div>
      <div className="wide" {...reveal("up", 500)}><button type="submit" disabled={pending} className="btn btn-dark btn-hover-primary">{pending ? "Đang gửi..." : "Gửi tin nhắn"}</button></div>
      <p className="form-status wide" role="status">{sent && (sent.ok ? "Đã gửi tin nhắn. Cửa hàng sẽ trả lời qua email của bạn." : sent.message)}</p>
    </form>
  );
}
