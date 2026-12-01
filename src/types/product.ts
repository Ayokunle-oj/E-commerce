// One shared shape for a product. The card, the grid, search and the cart all use this.
//
// Price fields, in whole naira:
//   oldPrice  = the base / previous price (the "was" price)
//   price     = the current, discounted price people pay
// For a product with variations (sizes, colours, storage...), `price` is the LOWEST variant price
// and `priceMax` the highest. They are filled in from the variant data by data/variantUtils.ts,
// so the card, the cart and the product page can never disagree.
export type ProductStatus = "active" | "draft" | "archived";

export interface Product {
  id: string; // unique, used for the product page link and as the list key
  slug?: string; // optional friendly address, /product/<slug> works as well as /product/<id>
  name: string;
  description: string;
  price: number; // current price in whole naira, e.g. 8500. The card formats it as ₦8,500
  oldPrice?: number; // the REAL previous price. When it is higher than price, the card shows it slashed
  priceMax?: number; // highest variant price. Only set when variants have different prices
  stock: number; // how many are left (this is NOT the cart quantity). With variants: the total of all variants
  rating: number; // 0 to 5, from buyer reviews
  reviewCount?: number; // how many written reviews the rating is based on
  sold: number; // how many have been sold
  image: string; // picture URL
  category?: string; // used by search and the Suggested picks links
  brand?: string; // maker or label, used for "More from this brand"
  sku?: string; // stock keeping unit of the product (variants have their own)
  status?: ProductStatus; // missing means "active". Only active products can be bought
  hasVariants?: boolean; // true when the buyer must choose options (size, colour...) before buying
  verified?: boolean; // true ONLY after Fimba Go has checked the product
  quality?: number; // 0 to 100, Fimba Go's own inspection score. Leave out if not inspected
  tags?: string[]; // extra search words, e.g. "school bag" for a backpack. Used by search only
  addedOn?: string; // "YYYY-MM-DD" listing date. Used by search for "newest"
}
