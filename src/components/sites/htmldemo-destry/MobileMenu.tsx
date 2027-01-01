"use client";

import { useState, type ReactNode } from "react";
import type { MenuGroup, NavLink } from "@/types/destry";
import { useCatalog, useNewsMenu } from "./CatalogProvider";
import { contact } from "./contact";
import { homeMenu, mobilePagesMenu, page } from "./data";
import { LanguageCurrency } from "./Header";
import { FaIcon, PeIcon } from "./icons";
import { Overlay } from "./Overlay";
import { SocialLinks } from "./SocialLinks";
import { SiteLink } from "./SiteLink";

export function AccordionItem({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={open ? "active" : ""}>
      <a href="#" role="button" aria-expanded={open} onClick={(event) => { event.preventDefault(); setOpen(!open); }}>
        {label} <FaIcon name="angle-down" />
      </a>
      <div className="accordion" inert={!open}>
        <ul>{children}</ul>
      </div>
    </li>
  );
}

const linkItems = (links: NavLink[]) => links.map(({ label, href }) => <li key={label}><SiteLink href={href}>{label}</SiteLink></li>);
const accordionItem = ({ label, links }: MenuGroup) => <AccordionItem key={label} label={label}>{linkItems(links)}</AccordionItem>;

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { categoryMenu } = useCatalog();
  const newsMenu = useNewsMenu();
  return (
    <Overlay open={open} onClose={onClose} label="Menu" className="mobile-menu-overlay">
      <div className="mobile-menu-inner">
        <button type="button" className="offcanvas-btn-close" aria-label="Đóng menu" onClick={onClose}><PeIcon name="close" /></button>
        <nav aria-label="Menu di động">
          <ul className="mobile-menu">
            {accordionItem({ label: "Trang chủ", links: homeMenu })}
            <AccordionItem label="Danh mục">
              {linkItems([{ label: "Tất cả sản phẩm", href: page("shop-grid") }])}
              {categoryMenu.map(({ label, href = page("shop-grid"), links }) => accordionItem({ label, links: [{ label: "Xem tất cả", href }, ...links] }))}
            </AccordionItem>
            {[mobilePagesMenu, { label: "Tin tức", links: newsMenu }].map(accordionItem)}
            <li><SiteLink href={page("about")}>Giới thiệu</SiteLink></li>
            <li><SiteLink href={page("contact")}>Liên hệ</SiteLink></li>
          </ul>
        </nav>
        <div className="offcanvas-lag-curr">
          <h2 className="title">Ngôn ngữ</h2>
          <div className="header-top-lan-curr-link"><LanguageCurrency /></div>
        </div>
        <div className="mobile-menu-footer">
          <ul className="contact-links">
            <li><FaIcon name="phone" /><a href={contact.phoneHref}>{contact.phone}</a></li>
            <li><FaIcon name="envelope-o" /><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
            <li><FaIcon name="clock-o" /> <span>{contact.hours}</span></li>
          </ul>
          <SocialLinks />
        </div>
      </div>
    </Overlay>
  );
}
