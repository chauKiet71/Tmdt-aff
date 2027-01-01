"use client";

import dynamic from "next/dynamic";

/** Only in the browser: the text editor cannot be drawn by the server, and unsaved work is kept in the browser. */
export const ArticleEditorLoader = dynamic(() => import("./ArticleEditor").then(({ ArticleEditor }) => ArticleEditor), {
  ssr: false,
  loading: () => <p role="status" className="py-20 text-center text-neutral-500">Đang mở trình soạn bài...</p>,
});
