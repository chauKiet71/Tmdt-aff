"use client";

import { useEffect, useRef, type KeyboardEventHandler, type MouseEvent, type ReactNode } from "react";

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  /** Gets keys from the first moment: the dialog itself has focus when it opens. */
  onKeyDown?: KeyboardEventHandler;
  label: string;
  className: string;
  children: ReactNode;
}

/** Full-screen native dialog: focus trap, Escape and scroll lock come with it. */
export function Overlay({ open, onClose, onKeyDown, label, className, children }: OverlayProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && dialog && !dialog.open) {
      dialog.showModal();
      dialog.focus();
    }
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  // Links to cloned pages navigate without a reload, so the dialog has to close itself.
  const closeOnNavigation = (event: MouseEvent<HTMLDialogElement>) => {
    if ((event.target as Element).closest('a[href^="/"]')) onClose();
  };

  return (
    <dialog ref={ref} tabIndex={-1} className={`overlay ${className}`} aria-label={label} onClose={onClose} onKeyDown={onKeyDown} onClick={closeOnNavigation}>
      <div className="offcanvas-overlay" onClick={onClose} />
      {children}
    </dialog>
  );
}
