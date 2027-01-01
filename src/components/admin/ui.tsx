"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { heading } from "./styles";

interface FieldProps {
  label: string;
  hint?: ReactNode;
  error?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby": string }) => ReactNode;
}

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-neutral-800">{label}</label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": `${id}-note` })}
      <p id={`${id}-note`} className={cn("mt-1.5 text-[13px] leading-5 empty:hidden", error ? "text-[#c22121]" : "text-neutral-500")}>{error ?? hint}</p>
    </div>
  );
}

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Native dialog: it keeps the focus inside and closes on Escape. */
export function Dialog({ open, title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose} className="m-auto w-[min(92vw,460px)] rounded-lg bg-white p-6 text-[15px] leading-6 text-neutral-600 shadow-xl backdrop:bg-black/40">
      <h2 id={titleId} className={cn(heading, "mb-2 text-lg")}>{title}</h2>
      {open && children}
    </dialog>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p role="alert" className="rounded-md bg-[#fff0f0] px-3 py-2 text-sm leading-5 text-[#b32020] empty:hidden">{children}</p>;
}
