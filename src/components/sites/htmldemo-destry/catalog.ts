import type { CatalogData, Category, Group, MenuGroup, Product } from "@/types/destry";
import { asset, page } from "./data";

export const slugify = (name: string) =>
  name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const productHref = ({ slug }: Product) => `${page("single-product")}/${slug}`;
export const productCode = ({ id }: Pick<Product, "id">) => `SP${String(id).padStart(3, "0")}`;
export const categoryHref = (id: string) => `${page("shop-grid")}?danh-muc=${id}`;

export const discountOf = ({ price, oldPrice }: Pick<Product, "price" | "oldPrice">) =>
  oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;

export const PHOTO_SIZES = { "large-size": 800, "medium-size": 540, "small-product": 200 } as const;
export type PhotoSize = keyof typeof PHOTO_SIZES;

/** Names of photos uploaded in the admin start with "u-"; the others came with the shop and are in public/. */
export const isUpload = (name: string) => /^u-[a-z0-9]+$/.test(name);

/** Photos that came with the shop have a medium size only when they were a main photo, such as 001 but not 001-2. */
export function photoSrc(name: string, size: PhotoSize) {
  if (isUpload(name)) return `/product-photos/${size}/${name}.webp`;
  return asset(`products/${size === "medium-size" && name.includes("-") ? "large-size" : size}/${name}`);
}

/**
 * The wide photo for links shared on Facebook, Zalo and others. They keep a photo for as long as its address stays
 * the same, so the address changes along with what the photo shows.
 */
export const SHARE_PHOTO = { width: 1200, height: 630 } as const;
export const sharePhotoSrc = ({ slug, price, oldPrice, photos }: Product) =>
  `/share-photos/${slug}.jpg?v=${price}-${oldPrice ?? 0}-${photos[0]}`;

/** A category or one of its groups, with the products it holds. */
export interface Listing extends Group {
  products: Product[];
}
export interface CategoryListing extends Category, Listing {
  groups: Listing[];
}

/** Every lookup the shop's pages make, built from the stored categories and products. */
export function createCatalog(data: CatalogData) {
  const products = data.products.toSorted((a, b) => b.sold - a.sold);
  const byId = new Map(products.map((product) => [product.id, product]));
  const bySlug = new Map(products.map((product) => [product.slug, product]));

  /** Only what has products, so the menu never leads to an empty page. */
  const categories: CategoryListing[] = data.categories
    .map((category) => {
      const groups = category.groups
        .map((group) => ({ ...group, products: products.filter((product) => product.group === group.id) }))
        .filter((group) => group.products.length > 0);
      const ids = new Set(groups.map((group) => group.id));
      return { ...category, groups, products: products.filter((product) => ids.has(product.group)) };
    })
    .filter((category) => category.groups.length > 0);

  const listings = new Map<string, Listing>(categories.flatMap((category) => [category, ...category.groups]).map((listing) => [listing.id, listing]));
  const categoryByGroup = new Map(categories.flatMap((category) => category.groups.map((group) => [group.id, category])));
  /** A product always has a category: the admin only removes a group once its products have moved. */
  const categoryOf = ({ group }: Product) => categoryByGroup.get(group)!;

  const categoryMenu: MenuGroup[] = categories.map(({ id, label, groups }) => ({
    label,
    href: categoryHref(id),
    links: groups.map((group) => ({ label: group.label, href: categoryHref(group.id) })),
  }));

  return {
    /** Best sellers first. */
    products,
    categories,
    categoryMenu,
    categoryOf,
    findProduct: (slug: string) => bySlug.get(slug),
    findProductById: (id: number) => byId.get(id),
    findListing: (id: string | null) => (id === null ? undefined : listings.get(id)),
    hasSizes: (product: Product) => categoryOf(product).sizes === true,
    summaryOf: (product: Product) => `${product.name} thuộc nhóm ${categoryOf(product).label}.`,

    /** Best sellers of the same group, then of the same category, topped up with the rest of the shop. */
    relatedTo(product: Product) {
      const others = products.filter(({ id }) => id !== product.id);
      const sameGroup = others.filter(({ group }) => group === product.group);
      const sameCategory = others.filter((other) => categoryOf(other) === categoryOf(product));
      return [...new Set([...sameGroup, ...sameCategory, ...others])].slice(0, 5);
    },
  };
}

export type Catalog = ReturnType<typeof createCatalog>;
