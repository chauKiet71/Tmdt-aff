"use client";

import { useState, type FormEvent } from "react";
import { reveal } from "./reveal-props";

/** The source posts to a PHP mail script. There is no backend here, so nothing is sent and the text stays in the form. */
export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <form className="contact-form" onSubmit={submit} onInput={() => setSubmitted(false)}>
      <div {...reveal("up", 300)}><input type="text" name="name" required autoComplete="name" aria-label="Họ tên" placeholder="Họ tên *" /></div>
      <div {...reveal("up", 400)}><input type="email" name="email" required autoComplete="email" aria-label="Email" placeholder="Email *" /></div>
      <div className="wide" {...reveal("up", 300)}><input type="text" name="subject" required aria-label="Tiêu đề" placeholder="Tiêu đề *" /></div>
      <div className="wide" {...reveal("up", 400)}><textarea name="message" required aria-label="Nội dung" placeholder="Nội dung *" /></div>
      <div className="wide" {...reveal("up", 500)}><button type="submit" className="btn btn-dark btn-hover-primary">Gửi tin nhắn</button></div>
      <p className="form-status wide" role="status">{submitted && "Bản demo: tin nhắn chưa được gửi đi. Vui lòng gọi điện hoặc gửi email cho cửa hàng."}</p>
    </form>
  );
}
