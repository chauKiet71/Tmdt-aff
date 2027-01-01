"use client";

import { FaIcon } from "./icons";

/** The source's Youtube and Vimeo icons are left out: neither can share a page. */
const TARGETS = [
  { title: "Facebook", icon: "facebook", address: "https://www.facebook.com/sharer/sharer.php?u=" },
  { title: "Twitter", icon: "twitter", address: "https://twitter.com/intent/tweet?url=" },
  { title: "Linkedin", icon: "linkedin", address: "https://www.linkedin.com/sharing/share-offsite/?url=" },
] as const;

export function ShareLinks() {
  return (
    <div className="share-links">
      {TARGETS.map(({ title, icon, address }) => (
        <button key={title} type="button" title={title} aria-label={`Chia sẻ lên ${title}`} onClick={() => window.open(address + encodeURIComponent(location.href), "_blank", "noopener")}>
          <FaIcon name={icon} />
        </button>
      ))}
    </div>
  );
}
