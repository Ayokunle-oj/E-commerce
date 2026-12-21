import { createContext } from "react";
import type { CartLine, CartVariantInfo } from "../types/cart";
import type { Product } from "../types/product";

export interface LastAction {
  key: number;
  kind: "removed" | "wishlisted";
  item: CartLine;
  index: number;
}

export interface CartContextValue {
  items: CartLine[];
  wishlist: Product[];
  last: LastAction | null;
  itemCount: number; // number of distinct cart entries, used for the nav badges
  subtotal: number; // items only, before delivery and promo
  // Pass `variant` for a product with options. Without it the product is added as it is.
  addToCart: (
    product: Product,
    options?: { variant?: CartVariantInfo; quantity?: number },
  ) => void;
  // For these four the id is the cart line's lineId (the product id, or "<product>::<variant>")
  setQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void; // from the cart page: leaves an undo toast
  deleteItem: (lineId: string) => void; // from product cards: removes quietly, no undo toast
  moveToWishlist: (lineId: string) => void;
  clearCart: () => void; // after a confirmed payment: empties the cart (the wishlist stays)
  removeFromWishlist: (id: string) => void;
  toggleWishlist: (product: Product) => void; // heart on the product page
  moveToCart: (id: string) => void;
  undo: () => void;
  dismissUndo: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);
