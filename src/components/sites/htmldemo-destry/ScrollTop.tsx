"use client";

import { useEffect, useState } from "react";
import { FaIcon } from "./icons";

/** Appears only while scrolling up, below the first 200px. */
export function ScrollTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const update = () => {
      setVisible(window.scrollY <= last && window.scrollY > 200);
      last = window.scrollY;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <button type="button" className={`scroll-top ${visible ? "show" : ""}`} aria-label="Lên đầu trang" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      <FaIcon name="long-arrow-up" className="arrow-top" />
      <FaIcon name="long-arrow-up" className="arrow-bottom" />
    </button>
  );
}
