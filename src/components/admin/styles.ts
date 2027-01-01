import { cn } from "@/lib/utils";

// Kept out of ui.tsx: server components cannot use values from a client file.
const BUTTONS = {
  primary: "bg-[#212121] text-white hover:bg-[#ff4545]",
  outline: "border border-neutral-300 bg-white text-neutral-800 hover:border-neutral-800",
  danger: "bg-[#d92d2d] text-white hover:bg-[#b32020]",
};

/** Class names of a button, for buttons and for links that look like one. */
export const button = (kind: keyof typeof BUTTONS = "primary", className?: string) =>
  cn(
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold whitespace-nowrap transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4545] disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4",
    BUTTONS[kind],
    className,
  );

export const iconButton =
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-[#ff4545] disabled:cursor-not-allowed disabled:opacity-30 [&_svg]:size-[18px]";

export const input =
  "h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-[15px] text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 aria-invalid:border-[#d92d2d]";

export const panel = "rounded-lg border border-neutral-200 bg-white";

export const heading = "font-[family-name:var(--font-montserrat)] font-semibold text-neutral-900";
