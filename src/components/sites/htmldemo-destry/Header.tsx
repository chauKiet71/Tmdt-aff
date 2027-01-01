"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import type { MenuGroup } from "@/types/destry";
import { useCatalog, useNewsMenu } from "./CatalogProvider";
import { contact } from "./contact";
import { asset, homeMenu, page, pagesMenu } from "./data";
import { FaIcon, PeIcon } from "./icons";
import { MobileMenu } from "./MobileMenu";
import { Overlay } from "./Overlay";
import { useDismiss } from "./use-dismiss";
import { SiteLink } from "./SiteLink";

function Dropdown({ options, className }: { options: string[]; className: string }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(options[0]);
  const ref = useRef<HTMLDivElement>(null);

  useDismiss(ref, open, () => setOpen(false));

  return (
    <div className={`dropdown ${className}`} ref={ref}>
      <button type="button" className="dropdown-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        {selected} <FaIcon name="angle-down" />
      </button>
      {open && (
        <ul className="dropdown-menu">
          {options.map((option) => (
            <li key={option}>
              <button type="button" className="dropdown-item" onClick={() => { setSelected(option); setOpen(false); }}>
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LanguageCurrency() {
  return (
    <>
      <Dropdown className="header-top-lan" options={["Tiếng Việt", "Tiếng Anh", "Tiếng Nhật", "Tiếng Ả Rập"]} />
      <Dropdown className="header-top-curr" options={["VND"]} />
    </>
  );
}

/** Opens on hover and focus through CSS, and closes when a link in it is followed. */
function MenuItem({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  const [closed, setClosed] = useState(false);
  const reopen = () => setClosed(false);
  // Cloned pages load without a reload, so the menu would stay open under the pointer.
  const closeOnNavigation = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLElement>('a[href^="/"]');
    if (!link) return;
    link.blur();
    setClosed(true);
  };

  return (
    <li className={`has-children ${closed ? "closed" : ""} ${className}`} onMouseEnter={reopen} onFocus={reopen} onClick={closeOnNavigation}>
      <a href="#" aria-haspopup="true" onClick={(event) => event.preventDefault()}>
        <span>{label}</span> <FaIcon name="angle-down" />
      </a>
      {children}
    </li>
  );
}

function SubMenu({ label, links }: MenuGroup) {
  return (
    <MenuItem label={label}>
      <ul className="sub-menu">
        {links.map((item) => (
          <li key={item.label}><SiteLink href={item.href}>{item.label}</SiteLink></li>
        ))}
      </ul>
    </MenuItem>
  );
}

function MainMenu() {
  const { categoryMenu } = useCatalog();
  const newsMenu = useNewsMenu();
  return (
    <nav className="main-menu" aria-label="Menu chính">
      <ul>
        <SubMenu label="Trang chủ" links={homeMenu} />
        <MenuItem label="Danh mục" className="has-mega-menu">
          <div className="mega-menu">
            <ul className="mega-menu-groups">
              {categoryMenu.map(({ label, href = page("shop-grid"), links }) => (
                <li key={href}>
                  <h4 className="mega-menu-title"><SiteLink href={href}>{label}</SiteLink></h4>
                  <ul>
                    {links.map((item) => (
                      <li key={item.href}><SiteLink href={item.href}>{item.label}</SiteLink></li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <SiteLink href={page("shop-grid")} className="mega-menu-all">Xem tất cả sản phẩm</SiteLink>
          </div>
        </MenuItem>
        <SubMenu label="Trang" links={pagesMenu} />
        <SubMenu label="Tin tức" links={newsMenu} />
        <li><SiteLink href={page("contact")}><span>Liên hệ</span></SiteLink></li>
      </ul>
    </nav>
  );
}

function useSticky() {
  const [sticky, setSticky] = useState(false);
  useEffect(() => {
    const update = () => setSticky(window.scrollY > 350);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return sticky;
}

type Panel = "search" | "menu";

export function Header() {
  const { products } = useCatalog();
  const sticky = useSticky();
  const [panel, setPanel] = useState<Panel | null>(null);
  const close = () => setPanel(null);

  return (
    <header>
      <div className="header-top">
        <div className="container">
          <div className="header-top-lan-curr-link">
            <LanguageCurrency />
            <div className="header-top-links">
              <span>Gọi ngay</span>
              <a href={contact.phoneHref}>{contact.phone}</a>
            </div>
          </div>
          <p className="header-top-message">
            {products.length} sản phẩm bán chạy đã có tại cửa hàng. <SiteLink href={page("shop-grid")}>Mua ngay</SiteLink>
          </p>
        </div>
      </div>

      <div className="header-bottom">
        <div className={`header-sticky ${sticky ? "sticky" : ""}`}>
          <div className="container">
            <div className="header-logo">
              <SiteLink href="/"><Image src={asset("logo/logo")} alt="Destry" width={105} height={28} unoptimized loading="eager" /></SiteLink>
            </div>
            <MainMenu />
            <div className="header-actions">
              <button type="button" className="header-action-btn header-action-btn-search" aria-label="Tìm kiếm" onClick={() => setPanel("search")}>
                <PeIcon name="search" />
              </button>
              <SiteLink href={page("wishlist")} className="header-action-btn" aria-label="Yêu thích"><PeIcon name="like" /></SiteLink>
              <button type="button" className="header-action-btn header-action-btn-menu" aria-label="Menu" onClick={() => setPanel("menu")}>
                <FaIcon name="bars" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <MobileMenu open={panel === "menu"} onClose={close} />
      <Overlay open={panel === "search"} onClose={close} label="Tìm kiếm" className="offcanvas-search">
        <div className="offcanvas-search-inner">
          <button type="button" className="offcanvas-btn-close" aria-label="Đóng tìm kiếm" onClick={close}><PeIcon name="close" /></button>
          <form className="offcanvas-search-form" onSubmit={(event) => event.preventDefault()}>
            <input type="text" aria-label="Tìm kiếm" placeholder="Tìm sản phẩm..." className="offcanvas-search-input" />
          </form>
        </div>
      </Overlay>
    </header>
  );
}
