import type { NewsPhoto } from "@/types/destry";

export const PHOTO_TYPES = "image/jpeg,image/png,image/webp,image/avif,image/gif";

/** Sends one photo to the server. Its file name stays part of the address, where search engines read it. */
export async function uploadNewsPhoto(file: File): Promise<{ photo: NewsPhoto } | { message: string }> {
  try {
    const response = await fetch(`/admin/news-photos?ten=${encodeURIComponent(file.name)}`, { method: "POST", body: file });
    const answer: { name: string; width: number; height: number } | { message: string } = await response.json();
    return "name" in answer ? { photo: { ...answer, alt: "" } } : { message: `${file.name}: ${answer.message}` };
  } catch {
    return { message: `${file.name}: mất kết nối tới máy chủ` };
  }
}
