import type { CSSProperties } from "react";

type Direction = "up" | "right" | "left";

/**
 * Props for an element that slides in once it reaches the viewport.
 * RevealController may mark it before a suspended part hydrates, hence suppressHydrationWarning.
 */
export function reveal(direction: Direction, delay: number) {
  return { "data-reveal": direction, style: { "--reveal-delay": `${delay}ms` } as CSSProperties, suppressHydrationWarning: true };
}
