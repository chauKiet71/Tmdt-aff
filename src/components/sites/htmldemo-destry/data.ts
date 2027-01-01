import type { MenuGroup, NavLink } from "@/types/destry";

const SOURCE = "https://htmldemo.net/destry/destry";
const ASSETS = "/sites/htmldemo-destry/images";

const LOCAL_PAGES = new Set(["blog", "contact", "shop-grid", "single-product", "wishlist"]);

/** Cloned pages are local routes; the others keep pointing to the original site. */
export const page = (name: string) => (LOCAL_PAGES.has(name) ? `/${name}` : `${SOURCE}/${name}.html`);
export const asset = (path: string) => `${ASSETS}/${path}.webp`;

const link = (label: string, name: string): NavLink => ({ label, href: page(name) });

export const homeMenu: NavLink[] = [{ label: "Trang chủ 1", href: "/" }, link("Trang chủ 2", "index-2")];
export const pagesMenu: NavLink[] = [
  link("Giới thiệu", "about"),
  link("Liên hệ", "contact"),
  link("Câu hỏi thường gặp", "faq"),
  link("Lỗi 404", "404-error"),
];

/** Follows the home and category entries in the mobile menu. */
export const mobilePagesMenu: MenuGroup = {
  label: "Trang",
  links: [
    link("Về chúng tôi", "about"),
    link("Liên hệ", "contact"),
    link("Câu hỏi thường gặp", "faq"),
    link("Lỗi 404", "404-error"),
    link("Tài khoản", "my-account"),
    link("Đăng nhập | Đăng ký", "login-register"),
    link("Yêu thích", "wishlist"),
  ],
};

export const socialLinks = [
  { title: "Facebook", icon: "facebook" },
  { title: "Twitter", icon: "twitter" },
  { title: "Linkedin", icon: "linkedin" },
  { title: "Youtube", icon: "youtube" },
  { title: "Vimeo", icon: "vimeo" },
] as const;
