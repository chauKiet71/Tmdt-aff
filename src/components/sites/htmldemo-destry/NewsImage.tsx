import Image from "next/image";
import type { NewsPhoto } from "@/types/destry";
import { newsPhotoSet, newsPhotoSrc } from "./blog";

interface NewsImageProps {
  photo: NewsPhoto;
  /** How wide it is shown, as in the img tag's sizes. */
  sizes: string;
  /** For the photo that is in view when the page opens. */
  first?: boolean;
}

/** Uploads are already small WebP files in two widths, so Next.js does not have to resize them. */
export function NewsImage({ photo, sizes, first }: NewsImageProps) {
  const srcSet = newsPhotoSet(photo);
  const loading = first ? ({ loading: "eager", fetchPriority: "high" } as const) : {};
  // eslint-disable-next-line @next/next/no-img-element -- next/image has no srcset of its own files
  if (srcSet) return <img src={newsPhotoSrc(photo)} srcSet={srcSet} sizes={sizes} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" {...loading} />;
  return <Image src={newsPhotoSrc(photo)} alt={photo.alt} width={photo.width} height={photo.height} unoptimized {...loading} />;
}
