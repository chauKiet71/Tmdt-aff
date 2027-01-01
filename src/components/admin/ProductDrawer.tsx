"use client";

import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { productCode, productHref } from "@/components/sites/htmldemo-destry/catalog";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/destry";
import { heading, iconButton } from "./styles";

interface ProductDrawerProps {
  title: string;
  product?: Product;
  /** Missing at either end of the list. */
  onPrevious?: () => void;
  onNext?: () => void;
  onClose: () => void;
  children: ReactNode;
}

/** Panel on the right, over the list. It is open for as long as it is rendered. */
export function ProductDrawer({ title, product, onPrevious, onNext, onClose, children }: ProductDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // Closing it before it is removed gives the focus back to the row it was opened from.
    return () => dialog.close();
  }, []);

  /** A browser may close the dialog without asking (Escape twice). It stays until onClose says otherwise. */
  const closed = () => {
    if (!ref.current || ref.current.open) return;
    ref.current.showModal();
    onClose();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="drawer-title"
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => event.target === event.currentTarget && closed()}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="mr-0 ml-auto h-dvh max-h-none w-full max-w-[720px] overflow-hidden bg-white text-neutral-700 shadow-2xl backdrop:bg-black/40"
    >
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center gap-1 border-b border-neutral-200 py-2 pr-2 pl-5 sm:pl-6">
          <h2 id="drawer-title" className={cn(heading, "mr-auto text-base sm:text-lg")}>{title}{product && <span className="ml-2 text-sm font-medium text-neutral-500">{productCode(product)}</span>}</h2>
          {product && !product.hidden && <a href={productHref(product)} target="_blank" rel="noopener" aria-label="Xem trên cửa hàng" title="Xem trên cửa hàng" className={iconButton}><ExternalLink /></a>}
          {product && (
            <>
              <button type="button" disabled={!onPrevious} onClick={onPrevious} aria-label="Sản phẩm trước" title="Sản phẩm trước" className={iconButton}><ChevronLeft /></button>
              <button type="button" disabled={!onNext} onClick={onNext} aria-label="Sản phẩm sau" title="Sản phẩm sau" className={iconButton}><ChevronRight /></button>
            </>
          )}
          <button type="button" onClick={onClose} aria-label="Đóng" title="Đóng" className={iconButton}><X /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
