const ASSETS = "/sites/htmldemo-destry/images";

type Page = "blog" | "contact" | "shop-grid" | "single-product" | "wishlist";

export const page = (name: Page) => `/${name}`;
export const asset = (path: string) => `${ASSETS}/${path}.webp`;

export const socialLinks = [
  { title: "Facebook", icon: "facebook" },
  { title: "Twitter", icon: "twitter" },
  { title: "Linkedin", icon: "linkedin" },
  { title: "Youtube", icon: "youtube" },
  { title: "Vimeo", icon: "vimeo" },
] as const;
