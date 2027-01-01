import { socialLinks } from "./data";
import { FaIcon } from "./icons";

export function SocialLinks() {
  return (
    <div className="widget-social">
      {socialLinks.map(({ title, icon }) => (
        <a key={title} title={title} aria-label={title} href="#"><FaIcon name={icon} /></a>
      ))}
    </div>
  );
}
