import { contact } from "./contact";
import { page } from "./data";
import { FaIcon } from "./icons";
import { NewsletterForm } from "./NewsletterForm";
import { reveal } from "./reveal-props";
import { SiteLink } from "./SiteLink";
import { SocialLinks } from "./SocialLinks";

const COLUMNS = [
  {
    title: "Thông tin",
    links: ["Về chúng tôi", "Thông tin giao hàng", "Chính sách bảo mật", "Điều khoản & điều kiện", "Chăm sóc khách hàng", "Chính sách đổi trả"].map((label) => [label, "about"]),
  },
  {
    title: "Tài khoản",
    links: [["Tài khoản", "my-account"], ["Yêu thích", "wishlist"], ...["Bản tin", "Trung tâm trợ giúp", "Điều kiện", "Điều khoản sử dụng"].map((label) => [label, "contact"])],
  },
];

export function Footer() {
  return (
    <footer className="footer-section">
      <div className="footer-top section-padding">
        <div className="container">
          <div className="single-footer-widget" {...reveal("up", 200)}>
            <h2 className="widget-title">Liên hệ</h2>
            <p className="desc-content">Destry mang đến mỹ phẩm, trang phục nữ, túi xách, phụ kiện và đồ dùng cho mẹ & bé.</p>
            <ul className="widget-address">
              <li><span>Địa chỉ: </span> {contact.address}.</li>
              <li><span>Điện thoại: </span> <a href={contact.phoneHref}>{contact.phone}</a></li>
              <li><span>Email: </span> <a href={`mailto:${contact.email}`}>{contact.email}</a></li>
            </ul>
            <SocialLinks />
          </div>
          {COLUMNS.map(({ title, links }, i) => (
            <div key={title} className="single-footer-widget" {...reveal("up", 300 + i * 100)}>
              <h2 className="widget-title">{title}</h2>
              <ul className="widget-list">
                {links.map(([label, target]) => (
                  <li key={label}><SiteLink href={page(target)}>{label}</SiteLink></li>
                ))}
              </ul>
            </div>
          ))}
          <div className="single-footer-widget" {...reveal("up", 500)}>
            <h2 className="widget-title">Bản tin</h2>
            <p className="desc-content">Nhận email về sản phẩm mới và ưu đãi đặc biệt của cửa hàng.</p>
            <NewsletterForm />
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>© 2023 <strong>Destry </strong> Thực hiện với <FaIcon name="heart" className="text-danger" /> bởi <a href="https://hasthemes.com/">HasThemes.</a></p>
        </div>
      </div>
    </footer>
  );
}
