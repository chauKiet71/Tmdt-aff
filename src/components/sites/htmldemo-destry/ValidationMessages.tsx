"use client";

import { useEffect } from "react";

function messageFor({ validity }: HTMLInputElement | HTMLTextAreaElement) {
  if (validity.valueMissing) return "Vui lòng điền vào ô này.";
  if (validity.typeMismatch) return "Vui lòng nhập địa chỉ email hợp lệ, ví dụ ten@example.com.";
  return "Vui lòng kiểm tra lại nội dung ô này.";
}

const isField = (target: EventTarget | null) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

/** Browsers write form errors in their own language, so the page supplies the Vietnamese text. */
export function ValidationMessages() {
  useEffect(() => {
    const translate = ({ target }: Event) => {
      if (!isField(target)) return;
      target.setCustomValidity("");
      if (!target.validity.valid) target.setCustomValidity(messageFor(target));
    };
    const clear = ({ target }: Event) => {
      if (isField(target)) target.setCustomValidity("");
    };
    document.addEventListener("invalid", translate, true);
    document.addEventListener("input", clear, true);
    return () => {
      document.removeEventListener("invalid", translate, true);
      document.removeEventListener("input", clear, true);
    };
  }, []);
  return null;
}
