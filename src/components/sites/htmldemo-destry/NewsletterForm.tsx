"use client";

import { useState } from "react";

/** The source posts to its author's Mailchimp list, so this form stays local until a service is connected. */
export function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <form className="mc-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
      <input type="email" required aria-label="Địa chỉ email" className="email-box" placeholder="Nhập email của bạn..." />
      <button type="submit" className="newsletter-btn btn btn-primary btn-hover-dark">Đăng ký</button>
      <p role="status" className="newsletter-status">{submitted && "Bản demo: chưa kết nối dịch vụ gửi thư."}</p>
    </form>
  );
}
