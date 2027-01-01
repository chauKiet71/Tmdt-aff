"use client";

import { useActionState } from "react";
import { logIn } from "@/app/admin/actions";
import { button, input } from "./styles";
import { ErrorNote, Field } from "./ui";

export function LoginForm() {
  const [error, submit, pending] = useActionState(logIn, null);
  return (
    <form action={submit} className="grid gap-4">
      <Field label="Mật khẩu">
        {(props) => <input {...props} type="password" name="password" required autoFocus autoComplete="current-password" className={input} />}
      </Field>
      <ErrorNote>{error}</ErrorNote>
      <button disabled={pending} className={button()}>{pending ? "Đang đăng nhập..." : "Đăng nhập"}</button>
    </form>
  );
}
