import { products } from "../Components/products/products";
import type { Product } from "../types/product";

export interface RelatedGroup {
  id: string;
  title: string;
  products: Product[];
  seeAllTo?: string;
}

const MAX_PRODUCTS_PER_GROUP = 8;

export function getRelatedGroups(
  product: Product,
  excludedIds: ReadonlySet<string>,
): RelatedGroup[] {
  const unavailableIds = new Set(excludedIds);
  unavailableIds.add(product.id);

  const availableProducts = products.filter(
    (candidate) =>
      !unavailableIds.has(candidate.id) &&
      candidate.status !== "archived" &&
      candidate.status !== "draft" &&
      candidate.stock > 0,
  );
  const groups: RelatedGroup[] = [];

  if (product.category) {
    const categoryProducts = availableProducts
      .filter((candidate) => candidate.category === product.category)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, MAX_PRODUCTS_PER_GROUP);

    if (categoryProducts.length > 0) {
      groups.push({
        id: "category",
        title: `More in ${product.category}`,
        products: categoryProducts,
        seeAllTo: `/categories?cat=${encodeURIComponent(product.category)}`,
      });
      for (const candidate of categoryProducts) {
        unavailableIds.add(candidate.id);
      }
    }
  }

  if (product.brand) {
    const brandProducts = products
      .filter(
        (candidate) =>
          candidate.brand === product.brand &&
          !unavailableIds.has(candidate.id) &&
          candidate.status !== "archived" &&
          candidate.status !== "draft" &&
          candidate.stock > 0,
      )
      .sort((a, b) => b.sold - a.sold)
      .slice(0, MAX_PRODUCTS_PER_GROUP);

    if (brandProducts.length > 0) {
      groups.push({
        id: "brand",
        title: `More from ${product.brand}`,
        products: brandProducts,
      });
    }
  }

  return groups;
}
