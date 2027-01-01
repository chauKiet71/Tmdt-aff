"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveSite } from "@/app/admin/news-actions";
import type { FieldErrors } from "@/lib/destry/admin-save";
import { DESCRIPTION_LIMIT } from "@/lib/destry/seo";
import { cn } from "@/lib/utils";
import type { SiteData } from "@/types/destry";
import { attempt } from "../quick-edit";
import { button, input } from "../styles";
import { Field } from "../ui";
import { CoverField } from "./CoverField";
import { SearchPreview } from "./SearchPreview";

/** `address` is where the shop is known to be when the field is empty. */
export function SiteForm({ site, address }: { site: SiteData; address?: string }) {
  const [values, setValues] = useState({ url: site.url ?? "", name: site.name, tagline: site.tagline ?? "", description: site.description, googleCode: site.googleCode ?? "", image: site.image });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [pending, start] = useTransition();
  const change = (part: Partial<typeof values>) => {
    setValues((current) => ({ ...current, ...part }));
    setMessage(null);
  };
  const field = (name: "url" | "name" | "tagline" | "googleCode") => ({ value: values[name], autoComplete: "off", onChange: (event: { target: { value: string } }) => change({ [name]: event.target.value }), className: input });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    start(async () => {
      const answer = await attempt(saveSite(values));
      setErrors(answer.ok ? {} : (answer.errors ?? {}));
      setMessage(answer.ok ? { text: "Đã lưu." } : { text: answer.message, bad: true });
      if (answer.ok) setValues({ ...values, url: answer.site.url ?? "", googleCode: answer.site.googleCode ?? "" });
    });
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 p-5">
      <SearchPreview site={{ name: values.name, domain: (values.url || address || "tenmien.vn").replace(/^https?:\/\//, "") }} path={[]} title={[values.name, values.tagline].filter(Boolean).join(" - ")} description={values.description} />
      <Field label="Địa chỉ trang web" error={errors.url} hint={address && !values.url ? `Đang dùng ${address} của máy chủ.` : "Tên miền thật của cửa hàng, ví dụ destry.vn. Google cần địa chỉ này trong sitemap."}>
        {(props) => <input {...props} {...field("url")} inputMode="url" placeholder="destry.vn" />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Tên cửa hàng" error={errors.name}>{(props) => <input {...props} {...field("name")} maxLength={60} />}</Field>
        <Field label="Câu giới thiệu ngắn" hint="Đứng sau tên ở trang chủ.">{(props) => <input {...props} {...field("tagline")} maxLength={80} />}</Field>
      </div>
      <Field label="Mô tả trang chủ" hint={`${values.description.length}/${DESCRIPTION_LIMIT} ký tự. Cửa hàng bán gì, cho ai, có gì hay.`}>
        {(props) => <textarea {...props} rows={3} maxLength={300} value={values.description} onChange={(event) => change({ description: event.target.value })} className={cn(input, "h-auto py-2.5 leading-6")} />}
      </Field>
      <Field label="Mã xác minh Google Search Console" error={errors.googleCode} hint="Trong Search Console, chọn cách xác minh “Thẻ HTML” rồi dán cả dòng vào đây.">
        {(props) => <input {...props} {...field("googleCode")} spellCheck={false} />}
      </Field>
      <CoverField label="Ảnh khi chia sẻ trang chủ" photo={values.image} hint={values.image ? undefined : "Ảnh ngang 1200 x 630 px."} onChange={(image) => change({ image })} />
      <div className="flex items-center gap-3">
        <button disabled={pending} className={button()}>{pending ? "Đang lưu..." : "Lưu"}</button>
        <p role="status" className={cn("text-sm", message?.bad ? "text-[#c22121]" : "text-[#17643a]")}>{message?.text}</p>
      </div>
    </form>
  );
}
