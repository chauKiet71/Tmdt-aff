import "server-only";
import { cache } from "react";
import { createCatalog } from "@/components/sites/htmldemo-destry/catalog";
import type { CatalogData } from "@/types/destry";
import { jsonStore } from "./json-store";
import { removeUnusedPhotos } from "./photos";

interface StoredCatalog extends CatalogData {
  /** Id of the next new product, so a deleted product's id never returns in somebody's wishlist. */
  nextId: number;
}

const store = jsonStore<StoredCatalog>("catalog.json", {
  onSaved: (data) => removeUnusedPhotos(new Set(data.products.flatMap(({ photos }) => photos))),
});

/** Everything, for the admin. */
export const readCatalog = store.read;
export const updateCatalog = store.update;

/** What visitors may see. Hidden products are left out here, so nothing about them reaches a visitor's browser. */
export const readShop = cache(async (): Promise<CatalogData> => {
  const { categories, products } = await readCatalog();
  return { categories, products: products.filter(({ hidden }) => !hidden) };
});
export const getCatalog = cache(async () => createCatalog(await readShop()));
