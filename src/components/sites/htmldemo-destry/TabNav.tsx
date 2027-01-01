"use client";

import { reveal } from "./reveal-props";

const TABS = ["Hàng mới về", "Bán chạy", "Giảm giá"];

/** "Giảm giá" shows the same panel as "Hàng mới về", as in the source. */
export const panelForTab = (tab: number) => (tab === 1 ? 1 : 0);

interface TabNavProps {
  id: string;
  active: number;
  onChange: (tab: number) => void;
  className?: string;
  staggered?: boolean;
}

export function TabNav({ id, active, onChange, className = "", staggered }: TabNavProps) {
  return (
    <ul className={`product-tab-nav nav ${className}`} role="tablist" {...(staggered ? {} : reveal("left", 300))}>
      {TABS.map((label, i) => (
        <li key={label} className="nav-item" role="presentation" {...(staggered ? reveal("up", 300 + i * 100) : {})}>
          <button type="button" role="tab" aria-selected={i === active} aria-controls={`${id}-${panelForTab(i)}`} className={`nav-link ${i === active ? "active" : ""}`} onClick={() => onChange(i)}>
            {label}
          </button>
        </li>
      ))}
    </ul>
  );
}
