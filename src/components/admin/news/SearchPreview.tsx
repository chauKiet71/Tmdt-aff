import Image from "next/image";
import type { NewsPhoto } from "@/types/destry";
import { newsPhotoSrc } from "@/components/sites/htmldemo-destry/blog";

export interface PreviewSite {
  name: string;
  /** Without https://. */
  domain: string;
}

interface PreviewProps {
  site: PreviewSite;
  path: string[];
  title: string;
  description: string;
}

/** Roughly how Google shows the page on a phone. */
export function SearchPreview({ site, path, title, description }: PreviewProps) {
  return (
    <div className="rounded-md border border-neutral-200 p-3.5 font-[Arial,sans-serif]">
      <p className="flex items-center gap-2.5 text-[13px] leading-4 text-[#202124]">
        <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-xs font-bold">{site.name.charAt(0)}</span>
        <span className="min-w-0"><span className="block truncate">{site.name}</span><span className="block truncate text-xs text-[#4d5156]">{[site.domain, ...path].join(" › ")}</span></span>
      </p>
      <p className="mt-2 line-clamp-2 text-[19px] leading-6 break-words text-[#1a0dab]">{title || "Tiêu đề bài viết"}</p>
      <p className="mt-1 line-clamp-3 text-sm leading-[21px] break-words text-[#4d5156]">{description || "Mô tả sẽ hiện ở đây."}</p>
    </div>
  );
}

/** Roughly how Facebook and Zalo show a shared link. */
export function SharePreview({ site, title, description, photo }: Omit<PreviewProps, "path"> & { photo?: NewsPhoto }) {
  return (
    <div className="overflow-hidden rounded-md border border-neutral-200 bg-[#f0f2f5]">
      {photo ? <Image src={newsPhotoSrc(photo)} alt="" width={photo.width} height={photo.height} unoptimized className="aspect-[1.91] w-full object-cover" /> : <div className="flex aspect-[1.91] items-center justify-center bg-neutral-200 text-sm text-neutral-500">Chưa có ảnh bìa</div>}
      <div className="px-3 py-2.5">
        <p className="text-xs text-[#65686c] uppercase">{site.domain}</p>
        <p className="mt-0.5 line-clamp-2 text-[15px] leading-5 font-semibold text-[#080809]">{title || "Tiêu đề bài viết"}</p>
        <p className="mt-0.5 line-clamp-1 text-[13px] text-[#65686c]">{description}</p>
      </div>
    </div>
  );
}
