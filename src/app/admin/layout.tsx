import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: { absolute: "Quản trị - Velore" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-neutral-100 font-[family-name:var(--font-be-vietnam-pro)] text-neutral-700">{children}</div>;
}
