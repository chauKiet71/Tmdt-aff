"use client";

import { ArrowLeft, ArrowRight, ImagePlus, Star, X } from "lucide-react";
import Image from "next/image";
import { useState, type DragEvent } from "react";
import { photoSrc } from "@/components/sites/htmldemo-destry/catalog";
import { PHOTO_LIMIT } from "@/lib/destry/product-input";
import { cn } from "@/lib/utils";
import { ErrorNote } from "./ui";

async function upload(file: File): Promise<{ name: string } | { message: string }> {
  try {
    const response = await fetch("/admin/photos", { method: "POST", body: file });
    return await response.json();
  } catch {
    return { message: "mất kết nối tới máy chủ" };
  }
}

interface PhotoPickerProps {
  photos: string[];
  onChange: (update: (photos: string[]) => string[]) => void;
  uploading: boolean;
  onUploading: (uploading: boolean) => void;
}

const action = "flex size-8 cursor-pointer items-center justify-center rounded text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-[#ff4545] disabled:cursor-not-allowed disabled:opacity-25 [&_svg]:size-4";

/** The first photo is the main one. New photos are uploaded at once, and belong to the product when it is saved. */
export function PhotoPicker({ photos, onChange, uploading, onUploading }: PhotoPickerProps) {
  const [progress, setProgress] = useState("");
  const [failed, setFailed] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);

  const add = async (files: File[]) => {
    if (uploading || files.length === 0) return;
    const room = Math.max(0, PHOTO_LIMIT - photos.length);
    const problems = files.slice(room).map(({ name }) => `${name}: quá ${PHOTO_LIMIT} ảnh cho một sản phẩm`);
    const accepted = files.slice(0, room);
    setFailed([]);
    onUploading(true);
    // One after another, so a phone's connection and the server are not flooded.
    for (const [i, file] of accepted.entries()) {
      setProgress(`Đang tải ảnh ${i + 1}/${accepted.length}...`);
      const result = await upload(file);
      if ("name" in result) onChange((current) => [...current, result.name]);
      else problems.push(`${file.name}: ${result.message}`);
    }
    setProgress("");
    setFailed(problems);
    onUploading(false);
  };
  const move = (from: number, to: number) => onChange((current) => current.toSpliced(from, 1).toSpliced(to, 0, current[from]));
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    void add([...event.dataTransfer.files]);
  };

  return (
    <div onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((photo, i) => (
          <li key={photo} className="overflow-hidden rounded-md border border-neutral-200">
            <div className="relative">
              <Image src={photoSrc(photo, "medium-size")} alt={`Ảnh ${i + 1}`} width={270} height={270} unoptimized className="aspect-square w-full object-cover" />
              {i === 0 && <span className="absolute top-2 left-2 rounded bg-[#212121] px-2 py-0.5 text-xs font-semibold text-white">Ảnh chính</span>}
            </div>
            <div className="flex justify-between border-t border-neutral-200 p-0.5">
              <button type="button" className={action} disabled={i === 0} aria-label={`Chuyển ảnh ${i + 1} lên trước`} title="Lên trước" onClick={() => move(i, i - 1)}><ArrowLeft /></button>
              <button type="button" className={action} disabled={i === photos.length - 1} aria-label={`Chuyển ảnh ${i + 1} ra sau`} title="Ra sau" onClick={() => move(i, i + 1)}><ArrowRight /></button>
              <button type="button" className={action} disabled={i === 0} aria-label={`Đặt ảnh ${i + 1} làm ảnh chính`} title="Đặt làm ảnh chính" onClick={() => move(i, 0)}><Star /></button>
              <button type="button" className={cn(action, "hover:text-[#d92d2d]")} aria-label={`Bỏ ảnh ${i + 1}`} title="Bỏ ảnh" onClick={() => onChange((current) => current.filter((other) => other !== photo))}><X /></button>
            </div>
          </li>
        ))}
        <li>
          <label className={cn("flex h-full min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed px-3 text-center text-sm font-medium text-neutral-600 transition-colors focus-within:outline-2 focus-within:outline-[#ff4545] hover:border-neutral-800 hover:text-neutral-900", dragging ? "border-[#ff4545] bg-[#fff5f5]" : "border-neutral-400")}>
            <ImagePlus className="size-6" />
            <span role="status">{progress || "Thêm ảnh"}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple disabled={uploading} className="sr-only" onChange={(event) => { void add([...(event.target.files ?? [])]); event.target.value = ""; }} />
          </label>
        </li>
      </ul>
      {failed.length > 0 && <div className="mt-3"><ErrorNote>{failed.map((problem) => <span key={problem} className="block">{problem}</span>)}</ErrorNote></div>}
    </div>
  );
}
