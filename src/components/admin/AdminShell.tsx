"use client";

import { ExternalLink, LayoutDashboard, LogOut, MessageSquare, MousePointerClick, Newspaper, Package, SearchCheck, Tags } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { logOut } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { heading } from "./styles";

const item =
  "flex h-11 shrink-0 cursor-pointer items-center gap-3 rounded-md px-2 text-sm sm:px-3 sm:text-[15px] lg:w-full font-medium text-neutral-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#ff4545] [&_svg]:size-[18px]";

/** Sidebar on large screens, a bar on top with the same links on smaller ones. */
export function AdminShell({ counts, children }: { counts: { products: number; categories: number; articles: number; unread: number }; children: ReactNode }) {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);
  // The bar on phones is wider than the screen.
  useEffect(() => {
    const current = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (nav.current && current) nav.current.scrollLeft = current.offsetLeft - nav.current.offsetLeft - 48;
  }, [path]);
  const sections = [
    { href: "/admin", label: "Tổng quan", icon: <LayoutDashboard />, active: path === "/admin" },
    { href: "/admin/products", label: "Sản phẩm", icon: <Package />, count: counts.products, active: path.startsWith("/admin/products") },
    { href: "/admin/clicks", label: "Lượt bấm mua", icon: <MousePointerClick />, active: path.startsWith("/admin/clicks") },
    { href: "/admin/messages", label: "Tin nhắn", icon: <MessageSquare />, unread: counts.unread, active: path.startsWith("/admin/messages") },
    { href: "/admin/categories", label: "Danh mục", icon: <Tags />, count: counts.categories, active: path.startsWith("/admin/categories") },
    { href: "/admin/news", label: "Tin tức", icon: <Newspaper />, count: counts.articles, active: path.startsWith("/admin/news") },
    { href: "/admin/seo", label: "SEO", icon: <SearchCheck />, active: path.startsWith("/admin/seo") },
  ];
  return (
    <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="z-20 flex items-center gap-1 bg-[#1b1c1f] px-2 py-1.5 max-lg:sticky max-lg:top-0 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:px-3 lg:py-5">
        <p className={cn(heading, "px-3 pb-6 text-lg text-white max-lg:hidden")}>Velore <span className="text-sm font-medium text-neutral-400">quản trị</span></p>
        <nav ref={nav} aria-label="Quản trị" className="flex min-w-0 gap-1 max-sm:pr-8 max-sm:[mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)] max-lg:overflow-x-auto max-lg:[scrollbar-width:none] lg:flex-col">
          {sections.map(({ href, label, icon, count, unread, active }) => (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn(item, active && "bg-white/10 text-white [&_svg]:text-[#ff6b6b]")}>
              <span className="max-sm:hidden">{icon}</span>{label}
              {count !== undefined && <span className="ml-auto text-[13px] text-neutral-400 tabular-nums max-lg:hidden">{count}</span>}
              {!!unread && <span className="ml-auto rounded-full bg-[#d92d2d] px-2 text-[13px] leading-5 font-semibold text-white tabular-nums">{unread}<span className="sr-only"> chưa đọc</span></span>}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 lg:mt-auto lg:ml-0 lg:flex-col lg:gap-1">
          <a href="/" target="_blank" rel="noopener" aria-label="Xem cửa hàng" className={cn(item, "max-lg:w-11 max-lg:justify-center max-lg:px-0")}><ExternalLink /><span className="max-lg:hidden">Xem cửa hàng</span></a>
          <form action={logOut}>
            <button aria-label="Đăng xuất" className={cn(item, "max-lg:w-11 max-lg:justify-center max-lg:px-0")}><LogOut /><span className="max-lg:hidden">Đăng xuất</span></button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">{children}</main>
    </div>
  );
}
