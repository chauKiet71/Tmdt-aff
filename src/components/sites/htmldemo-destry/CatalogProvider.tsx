"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { CatalogData, NavLink } from "@/types/destry";
import { createCatalog, type Catalog } from "./catalog";

const CatalogContext = createContext<Catalog | null>(null);
const NewsMenuContext = createContext<NavLink[]>([]);

/** Hands the stored categories, products and news topics to the client components. Server components use getCatalog(). */
export function CatalogProvider({ data, newsMenu, children }: { data: CatalogData; newsMenu: NavLink[]; children: ReactNode }) {
  const catalog = useMemo(() => createCatalog(data), [data]);
  return (
    <CatalogContext.Provider value={catalog}>
      <NewsMenuContext.Provider value={newsMenu}>{children}</NewsMenuContext.Provider>
    </CatalogContext.Provider>
  );
}

export const useNewsMenu = () => useContext(NewsMenuContext);

export function useCatalog() {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("useCatalog must be used inside CatalogProvider");
  return catalog;
}
