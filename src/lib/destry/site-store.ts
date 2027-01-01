import "server-only";
import type { SiteData } from "@/types/destry";
import { jsonStore } from "./json-store";

const store = jsonStore<SiteData>("site.json", { empty: () => ({ name: "Velore", description: "" }) });

export const readSite = store.read;
export const updateSite = store.update;

/** The shop's address on the internet, from the admin or from SITE_URL. Undefined until one of them is set. */
export const siteUrl = ({ url }: SiteData) => url || process.env.SITE_URL?.replace(/\/+$/, "") || undefined;
