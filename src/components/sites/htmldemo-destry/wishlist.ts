import { createPersisted } from "./persisted";

/** Product ids, oldest first. Change the key when ids move to other products. */
export const wishlistStorage = createPersisted<number[]>("destry-wishlist-tiktok-100-v1", [], (stored) => {
  const ids: unknown = JSON.parse(stored);
  return Array.isArray(ids) ? [...new Set<number>(ids.filter((id) => typeof id === "number"))] : [];
});

export const toggleId = (ids: number[], id: number) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]);
