import { Check, ShoppingBag } from "lucide-react";
import type { PurchaseState } from "../../../data/variantUtils";
import type { PurchaseActions } from "./usePurchaseActions";

interface PurchaseButtonsProps {
  purchase: PurchaseState;
  actions: PurchaseActions;
  canBuy: boolean;
}

// Add to cart + Buy now. Used by the inline panel and the sticky phone bar.
function PurchaseButtons({ purchase, actions, canBuy }: PurchaseButtonsProps) {
  const { ready, purchasable, busy, inCart } = actions;
  // Before the options are chosen the buttons stay pressable: pressing explains what is missing
  const blocked = ready && !purchasable;
  let addLabel = "Add to cart";
  if (!canBuy) addLabel = "Unavailable";
  else if (blocked) addLabel = purchase.status === "unavailable" ? "Unavailable" : "Out of stock";
  else if (busy) addLabel = "Added";
  const buyBlocked = blocked || !canBuy;
  const atMax = ready && purchasable && inCart >= purchase.stock;

  return (
    <>
      <button
        type="button"
        className="purchase-buttons__add"
        disabled={buyBlocked || atMax}
        aria-disabled={buyBlocked || atMax}
        title={atMax ? "You already have the most available in your cart" : undefined}
        onClick={actions.addToCart}
      >
        {busy ? (
          <Check size={18} aria-hidden="true" />
        ) : (
          <ShoppingBag size={18} aria-hidden="true" />
        )}
        {atMax ? "Max in cart" : addLabel}
      </button>
      <button
        type="button"
        className="purchase-buttons__buy"
        disabled={buyBlocked}
        aria-disabled={buyBlocked}
        onClick={actions.buyNow}
      >
        Buy now
      </button>
    </>
  );
}

export default PurchaseButtons;
