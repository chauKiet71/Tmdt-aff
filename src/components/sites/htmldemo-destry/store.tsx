"use client";

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Product } from "@/types/destry";
import { useCatalog } from "./CatalogProvider";
import { toggleId, wishlistStorage } from "./wishlist";

interface Store {
  wishlist: Product[];
  toggleWishlist: (product: Product) => void;
  quickViewProduct: Product | null;
  quickViewOpen: boolean;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { findProductById } = useCatalog();
  const wishlist = useSyncExternalStore(wishlistStorage.subscribe, wishlistStorage.get, wishlistStorage.getServer);
  const [quickView, setQuickView] = useState<{ product: Product | null; open: boolean }>({ product: null, open: false });

  const store: Store = {
    // Products deleted since they were added are left out.
    wishlist: wishlist.map(findProductById).filter((product) => product !== undefined),
    toggleWishlist: ({ id }) => wishlistStorage.update((ids) => toggleId(ids, id)),
    quickViewProduct: quickView.product,
    quickViewOpen: quickView.open,
    openQuickView: (product) => setQuickView({ product, open: true }),
    // The product stays so the dialog keeps its content while it fades out.
    closeQuickView: () => setQuickView((current) => ({ ...current, open: false })),
  };
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
