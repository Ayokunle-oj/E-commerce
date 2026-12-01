import type { Product } from "./product";

/** A chosen option shown in the cart, e.g. { label: "Size", value: "42" }. */
export interface CartOption {
  label: string;
  value: string;
}

/** What the cart needs to know about the chosen variant. */
export interface CartVariantInfo {
  id: string;
  sku?: string;
  price: number;
  oldPrice?: number;
  stock: number;
  image?: string;
  options: CartOption[];
}

// A cart line is a product plus the variant picked. Two sizes of one shoe are two lines.
// `price`, `oldPrice`, `stock` and `image` already hold the VARIANT's values, so the cart,
// the totals and the stock limits just work without knowing about variants.
export interface CartLine extends Product {
  lineId: string; // product id, or "<product id>::<variant id>" for a variant. Unique in the cart
  quantity: number;
  addedBy: string; // user id, so group carts can attribute items later
  variantId?: string;
  variantOptions?: CartOption[];
}

export interface Cart {
  id: string;
  ownerId: string;
  items: CartLine[];
}

export const makeLineId = (productId: string, variantId?: string) =>
  variantId ? `${productId}::${variantId}` : productId;
