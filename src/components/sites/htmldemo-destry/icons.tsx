type LineIcon = "search" | "like" | "close" | "angle-left" | "angle-right" | "trash";
type SolidIcon =
  | "angle-down" | "bars" | "phone" | "envelope-o" | "clock-o" | "facebook" | "twitter" | "linkedin"
  | "youtube" | "vimeo" | "trash" | "heart" | "long-arrow-up" | "long-arrow-left" | "long-arrow-right" | "search"
  | "check-square" | "map-marker" | "mobile" | "truck" | "refresh" | "th" | "th-list";

/** Pe-icon-7-stroke glyph, the thin line icons of the source. */
export function PeIcon({ name }: { name: LineIcon }) {
  return <i className={`pe pe-${name}`} aria-hidden="true" />;
}

/** Font Awesome 4.7 glyph. */
export function FaIcon({ name, className = "" }: { name: SolidIcon; className?: string }) {
  return <i className={`fa fa-${name} ${className}`} aria-hidden="true" />;
}
