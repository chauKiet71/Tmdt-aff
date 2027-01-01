import type { DealProduct, Product } from "@/types/destry";
import type { Catalog } from "./catalog";

const inPairs = (products: Product[]) =>
  Array.from({ length: Math.ceil(products.length / 2) }, (_, i) => products.slice(i * 2, i * 2 + 2));

const endsAt = "2023-12-24T00:00:00";

/** The products of the home page's sections, chosen by id. */
export function homePicks({ products, findProductById }: Catalog) {
  /** Best sellers take the place of products that were deleted. */
  const pick = (...ids: number[]) => {
    const chosen = ids.map(findProductById).filter((product) => product !== undefined);
    const spare = products.filter((product) => !chosen.includes(product));
    return [...chosen, ...spare.slice(0, ids.length - chosen.length)];
  };
  const deals = (...ids: number[]): DealProduct[] => pick(...ids).map((product) => ({ ...product, endsAt }));

  return {
    /** Each entry is one carousel column holding two stacked products. These are the listings titled as new. */
    newArrivals: inPairs(pick(9, 12, 48, 33, 34, 40, 64, 51, 66, 92)),
    bestSellers: inPairs(products.slice(0, 8)),
    newDeals: deals(18, 17, 97),
    bestDeals: deals(5, 10),
    productLists: [
      { title: "Giá tốt nhất", delay: 300, pages: [pick(12, 3, 8), pick(60, 65, 37)] },
      { title: "Sản phẩm mới", delay: 500, pages: [pick(9, 48, 33), pick(34, 40, 51)] },
      { title: "Bán chạy", delay: 700, pages: [pick(11, 13, 14), pick(15, 19, 20)] },
    ],
  };
}

export type HomePicks = ReturnType<typeof homePicks>;
