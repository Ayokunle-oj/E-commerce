// The product variation model. Everything the product page shows about options comes from here,
// so a new kind of product (or the admin dashboard later) only has to provide data. No page code
// needs to change.

/** How a group of options is drawn. Pick whatever suits the data. */
export type VariationDisplay = "buttons" | "swatches" | "cards" | "dropdown";

export interface VariationOption {
  value: string; // stable key stored in variants and in the cart, e.g. "42" or "black"
  label?: string; // shown text. Falls back to value
  swatch?: string; // CSS colour, used by "swatches", e.g. "#111111"
  hint?: string; // small second line on "cards", e.g. "4GB RAM"
  image?: string; // picture to show when this option is chosen (optional)
}

/** One thing the buyer chooses, e.g. Size or Colour. */
export interface VariationDefinition {
  key: string; // e.g. "size", "colour", "storage". Unique inside a product
  label: string; // e.g. "Size", "Colour", "Storage"
  display: VariationDisplay;
  options: VariationOption[];
}

/** One purchasable combination. Not every combination has to exist. */
export interface ProductVariant {
  id: string; // unique across the catalogue, used by the cart
  sku?: string;
  options: Record<string, string>; // variation key -> option value. Must cover every variation
  price: number; // whole naira, what this combination costs now
  oldPrice?: number; // previous price of this combination, only if it really was higher
  stock: number; // 0 means out of stock
  images?: string[]; // pictures of exactly this combination (they win over option pictures)
}

/** What the buyer has picked so far: variation key -> option value. Can be partial. */
export type VariantSelection = Record<string, string>;

/** The variation data of one product. */
export interface VariationConfig {
  variations: VariationDefinition[];
  variants: ProductVariant[];
}
