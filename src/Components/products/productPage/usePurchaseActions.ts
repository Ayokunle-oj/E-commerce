import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  busy: boolean;
  feedback: Feedback | null;
  errorKeys: string[];
  setQuantity: (next: number) => void;
  addToCart: () => void;
  buyNow: () => void;
}

const BUSY_MS = 900;

/**
 * Quantity, validation and the add to cart / buy now actions for the product page.
 * The inline buttons and the sticky mobile bar both use it, so they always agree.
 */
export function usePurchaseActions(
  product: Product,
  config: VariationConfig | undefined,
  purchase: PurchaseState,
  canBuy: boolean,
  onMissing: (key: string) => void,
): PurchaseActions {
  const navigate = useNavigate();
  const { items, addToCart: addLine } = useCart();

  const [rawQuantity, setRawQuantity] = useState(1);
  const [showErrors, setShowErrors] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  // Blocks a second click before React has re-rendered. "add": an add was just made. "buy": leaving.
  const lockRef = useRef<"add" | "buy" | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const ready = !purchase.hasVariants || purchase.variant !== undefined;
  const lineId = makeLineId(product.id, purchase.variant?.id);
  const inCart = ready ? (items.find((i) => i.lineId === lineId)?.quantity ?? 0) : 0;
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

  // false means: stop, something is wrong or a click is already being handled
  function passesChecks(): boolean {
    if (lockRef.current || !canBuy) return false;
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
    lockRef.current = "add";
    setBusy(true);
    addLine(product, { variant: variantInfo, quantity });
    setRawQuantity(1);
    setFeedback({
      lineId,
      kind: "success",
      text: `Added ${quantity} to your cart.`,
    });
    timer.current = window.setTimeout(() => {
      lockRef.current = null;
      setBusy(false);
    }, BUSY_MS);
  }

  function buyNow() {
    // Pressed right after "Add to cart": the item is already in, so just carry on to the cart
    if (lockRef.current === "add" && canBuy && ready) {
      lockRef.current = "buy";
      navigate("/cart");
      return;
    }
    if (!passesChecks()) return;
    lockRef.current = "buy"; // stays locked: the page is about to change
    setBusy(true);
    if (remaining > 0) addLine(product, { variant: variantInfo, quantity });
    // Checkout is not built yet, so the cart is where the purchase continues
    navigate("/cart");
  }

  return {
    ready,
    purchasable,
    quantity,
    maxQuantity,
    inCart,
    busy,
    feedback: feedback && feedback.lineId === lineId ? feedback : null,
    errorKeys: showErrors ? purchase.missing.map((m) => m.key) : [],
    setQuantity: (next) =>
      setRawQuantity(Math.min(maxQuantity, Math.max(1, Math.floor(next) || 1))),
    addToCart,
    buyNow,
  };
}
