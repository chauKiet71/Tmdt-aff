import type { NavLink } from "@/types/destry";
import { SiteLink } from "./SiteLink";

interface BreadcrumbProps {
  title: string;
  current?: string;
  /** Pages between the home page and this one. */
  trail?: NavLink[];
  /** For pages whose real heading comes further down: a page should have one h1, and it should say what the page is about. */
  plain?: boolean;
}

export function Breadcrumb({ title, current = title, trail = [], plain }: BreadcrumbProps) {
  const Title = plain ? "p" : "h1";
  return (
    <div className="breadcrumb-area">
      <div className="breadcrumb-content">
        <Title className="title">{title}</Title>
        <ul>
          {[{ label: "Trang chủ", href: "/" }, ...trail].map(({ label, href }) => <li key={href}><SiteLink href={href}>{label}</SiteLink></li>)}
          <li aria-current="page">{current}</li>
        </ul>
      </div>
    </div>
  );
}
