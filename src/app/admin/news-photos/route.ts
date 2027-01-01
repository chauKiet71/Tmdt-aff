import type { NextRequest } from "next/server";
import { saveNewsPhoto } from "@/lib/destry/news-photos";
import { acceptPhoto } from "@/lib/destry/photo-upload";

/** A photo for the news, with the file's name in ?ten=. Answers with its new name, width and height. */
export const POST = (request: NextRequest) => acceptPhoto(request, (file) => saveNewsPhoto(file, request.nextUrl.searchParams.get("ten") ?? ""));
