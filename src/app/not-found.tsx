import type { Metadata } from "next";
import { SiteLink } from "@/components/sites/htmldemo-destry/SiteLink";
import "@/components/sites/htmldemo-destry/destry.css";
import "@/components/sites/htmldemo-destry/shop.css";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <main className="destry">
      <div className="container section-padding empty-cart">
        <h1>Không tìm thấy trang</h1>
        <p>Trang bạn tìm không tồn tại hoặc đã được chuyển đi.</p>
        <SiteLink href="/" className="btn btn-dark btn-hover-primary">Về trang chủ</SiteLink>
      </div>
    </main>
  );
}
