import Link from "next/link";
import type { ComponentProps } from "react";

/** Client-side navigation for cloned pages, a plain anchor for everything else. */
export function SiteLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  return href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href} {...props} />;
}
