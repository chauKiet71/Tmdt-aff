"use client";

import { useEffect } from "react";

function documentTop(element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/**
 * Reveals elements by their vertical position only, like the source's AOS setup.
 * An IntersectionObserver would leave off-screen carousel slides hidden.
 * The mutation observer picks up elements added by a route change.
 */
export function RevealController() {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const bottom = window.scrollY + window.innerHeight;
      document.querySelectorAll<HTMLElement>(".destry [data-reveal]:not([data-revealed])").forEach((element) => {
        if (documentTop(element) < bottom) element.dataset.revealed = "";
      });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return null;
}
