"use client";

import { ImagePlus } from "lucide-react";
import Image from "next/image";
import { useState, type DragEvent } from "react";
import { newsPhotoSrc } from "@/components/sites/htmldemo-destry/blog";
import { cn } from "@/lib/utils";
import type { NewsPhoto } from "@/types/destry";
import { button, input } from "../styles";
import { PHOTO_TYPES, uploadNewsPhoto } from "./upload";

interface CoverFieldProps {
  label: string;
  photo?: NewsPhoto;
  onChange: (photo?: NewsPhoto) => void;
  hint?: string;
  error?: string;
}

export function CoverField({ label, photo, onChange, hint, error }: CoverFieldProps) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const shown = problem || error;

  const upload = async (file?: File) => {
    if (!file || busy) return;
    setBusy(true);
    const result = await uploadNewsPhoto(file);
    setBusy(false);
    setProblem("message" in result ? result.message : "");
    if ("photo" in result) onChange({ ...result.photo, alt: photo?.alt ?? "" });
  };
  const drop = (event: DragEvent) => {
    event.preventDefault();
    void upload(event.dataTransfer.files[0]);
  };
  const picker = <input type="file" accept={PHOTO_TYPES} disabled={busy} className="sr-only" onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ""; }} />;

  return (
    <div className="relative" onDragOver={(event) => event.preventDefault()} onDrop={drop}>
      <p className="mb-1.5 text-sm font-semibold text-neutral-800">{label}</p>
      {photo ? (
        <div className="flex flex-wrap gap-4">
          <Image src={newsPhotoSrc(photo)} alt="" width={photo.width} height={photo.height} unoptimized className="aspect-[3/2] w-full max-w-52 rounded-md border border-neutral-200 object-cover" />
          <div className="min-w-56 flex-1">
            <input aria-label="Mô tả ảnh" placeholder="Trong ảnh có gì? (cho Google)" maxLength={250} value={photo.alt} onChange={(event) => onChange({ ...photo, alt: event.target.value })} className={input} />
            <div className="mt-2 flex gap-2">
              <label className={cn(button("outline"), "focus-within:outline-2 focus-within:outline-[#ff4545]")}>{busy ? "Đang tải..." : "Đổi ảnh"}{picker}</label>
              <button type="button" className={button("outline")} onClick={() => onChange(undefined)}>Bỏ ảnh</button>
            </div>
          </div>
        </div>
      ) : (
        <label className="flex min-h-24 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-neutral-400 px-4 text-sm font-medium text-neutral-600 focus-within:outline-2 focus-within:outline-[#ff4545] hover:border-neutral-800 hover:text-neutral-900">
          <ImagePlus className="size-5" /> {busy ? "Đang tải ảnh..." : "Chọn hoặc kéo ảnh vào đây"}{picker}
        </label>
      )}
      <p role={shown ? "alert" : undefined} className={cn("mt-1.5 text-[13px] leading-5 empty:hidden", shown ? "text-[#c22121]" : "text-neutral-500")}>{shown || hint}</p>
    </div>
  );
}
