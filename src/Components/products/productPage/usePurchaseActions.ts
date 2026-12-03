import { useState } from "react";
import type { Product } from "../../../types/product";
import type { VariationConfig } from "../../../types/variation";
import { makeLineId } from "../../../types/cart";
import { useCart } from "../../../context/useCart";
import { toCartVariant, type PurchaseState } from "../../../data/variantUtils";

interface Feedback {
  lineId: string; // the message only shows while this same variant is selected
  kind: "success" | "info";
  text: string;
}

export interface PurchaseActions {
  ready: boolean; // every option is chosen (or the product has none)
  purchasable: boolean; // ready, in stock and the product can be sold
  quantity: number;
  maxQuantity: number;
  inCart: number; // how many of this exact variant are already in the cart
  inCartMode: boolean; // this exact variant is in the cart: show "Added" and the stepper
  feedback: Feedback | null;
  errorKeys: string[];
  setQuantity: (next: number) => void;
  addToCart: () => void;
  setInCart: (next: number) => void; // change how many of this variant are in the cart
  removeFromCart: () => void; // take this variant out of the cart
}

/**
 * Quantity, validation and the add to cart action for the product page.
 * The inline button (tablet and desktop) and the sticky bar (phones) both use it.
 */
export function usePurchaseActions(
  product: Product,
  config: VariationConfig | undefined,
  purchase: PurchaseState,
  canBuy: boolean,
  onMissing: (key: string) => void,
): PurchaseActions {
  const { items, addToCart: addLine, setQuantity: setLineQuantity, deleteItem } = useCart();

  const [rawQuantity, setRawQuantity] = useState(1);
  const [showErrors, setShowErrors] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const ready = !purchase.hasVariants || purchase.variant !== undefined;
  const lineId = makeLineId(product.id, purchase.variant?.id);
  const inCart = ready ? (items.find((i) => i.lineId === lineId)?.quantity ?? 0) : 0;
  const inCartMode = canBuy && ready && inCart > 0;
  const purchasable =
    canBuy &&
    ready &&
    (purchase.status === "in-stock" || purchase.status === "low-stock");
  const remaining = purchasable ? Math.max(0, purchase.stock - inCart) : 0;
  // Before every option is chosen the limit is the stock of what could still be picked
  const maxQuantity = Math.max(1, ready ? remaining : purchase.stock);
  const quantity = Math.min(Math.max(1, rawQuantity), maxQuantity);

  const variantInfo =
    config && purchase.variant ? toCartVariant(config.variations, purchase.variant) : undefined;

  // false means: stop, something is wrong
  function passesChecks(): boolean {
    if (!canBuy) return false;
    if (!ready) {
      setShowErrors(true);
      if (purchase.missing[0]) onMissing(purchase.missing[0].key);
      return false;
    }
    return purchasable;
  }

  function addToCart() {
    if (!passesChecks()) return;
    if (remaining <= 0) {
      setFeedback({
        lineId,
        kind: "info",
        text: `You already have all ${purchase.stock} available in your cart.`,
      });
      return;
    }
    addLine(product, { variant: variantInfo, quantity });
    setRawQuantity(1);
    setFeedback({
      lineId,
      kind: "success",
      text: `Added ${quantity} to your cart.`,
    });
  }

  function setInCart(next: number) {
    setFeedback(null);
    setLineQuantity(lineId, Math.min(purchase.stock, Math.max(1, Math.floor(next) || 1)));
  }

  function removeFromCart() {
    setFeedback(null);
    setRawQuantity(1);
    deleteItem(lineId);
  }

  // Once it is in the cart and nothing was just added, the message says how many are there
  const rawFeedback = feedback && feedback.lineId === lineId ? feedback : null;
  const shownFeedback: Feedback | null =
    rawFeedback ??
    (inCartMode ? { lineId, kind: "info", text: `${inCart} in your cart.` } : null);
  return {
    ready,
    purchasable,
    quantity,
    maxQuantity,
    inCart,
    inCartMode,
    feedback: shownFeedback,
    errorKeys: showErrors ? purchase.missing.map((m) => m.key) : [],
    setQuantity: (next) =>
      setRawQuantity(Math.min(maxQuantity, Math.max(1, Math.floor(next) || 1))),
    addToCart,
    setInCart,
    removeFromCart,
  };
}
