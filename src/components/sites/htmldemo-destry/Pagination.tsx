"use client";

interface PaginationProps {
  label: string;
  pages: number;
  current: number;
  onChange: (page: number) => void;
}

export function Pagination({ label, pages, current, onChange }: PaginationProps) {
  return (
    <nav aria-label={label}>
      <ul className="pagination">
        <li><button type="button" className="page-link" aria-label="Trang trước" disabled={current === 1} onClick={() => onChange(current - 1)}>«</button></li>
        {Array.from({ length: pages }, (_, i) => i + 1).map((number) => (
          <li key={number}>
            <button type="button" className={`page-link ${number === current ? "active" : ""}`} aria-current={number === current ? "page" : undefined} onClick={() => onChange(number)}>{number}</button>
          </li>
        ))}
        <li><button type="button" className="page-link" aria-label="Trang sau" disabled={current === pages} onClick={() => onChange(current + 1)}>»</button></li>
      </ul>
    </nav>
  );
}
