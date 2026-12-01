// The one place search reads products from. It does not copy the catalogue: it layers the
// search-only fields (brand, tags, addedOn) onto the same products every other page uses.
// When products come from an API, replace this file's body with the API call (or delete it
// and let the API service return products directly).
import { products } from "../products/products";
import { searchMeta } from "./productSearchMeta";
import type { Product } from "../../types/product";

let cache: Product[] | null = null;

export function getCatalog(): Product[] {
  cache ??= products.map((product) => ({
    ...product,
    ...(searchMeta[product.id] ?? {}),
  }));
  return cache;
}
