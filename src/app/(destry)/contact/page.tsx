import { Breadcrumb } from "@/components/sites/htmldemo-destry/Breadcrumb";
import { ContactPage } from "@/components/sites/htmldemo-destry/ContactPage";
import { pageMeta } from "@/lib/destry/page-meta";

export const generateMetadata = () => pageMeta({ title: "Liên hệ", description: "Địa chỉ, số điện thoại, email và mẫu gửi lời nhắn cho cửa hàng.", path: "/contact" });

export default function ContactRoute() {
  return (
    <>
      <Breadcrumb title="Liên hệ" />
      <ContactPage />
    </>
  );
}
