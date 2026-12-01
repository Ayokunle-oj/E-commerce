import { Check, ShoppingBag } from "lucide-react";
import type { PurchaseState } from "../../../data/variantUtils";
import type { PurchaseActions } from "./usePurchaseActions";

interface PurchaseButtonsProps {
  purchase: PurchaseState;
  actions: PurchaseActions;
  canBuy: boolean;
}

// The one Add to cart button. Used by the panel (tablet, desktop) and the sticky bar (phones).
function PurchaseButtons({ purchase, actions, canBuy }: PurchaseButtonsProps) {
  const { ready, purchasable, busy, inCart } = actions;
  // Before the options are chosen the button stays pressable: pressing explains what is missing
  const blocked = !canBuy || (ready && !purchasable);
  const atMax = ready && purchasable && inCart >= purchase.stock;

  let label = "Add to cart";
  if (!canBuy) label = "Unavailable";
  else if (ready && !purchasable) label = purchase.status === "unavailable" ? "Unavailable" : "Out of stock";
  else if (atMax) label = "Max in cart";
  else if (busy) label = "Added";

  return (
    <button
      type="button"
      className="purchase-buttons__add"
      disabled={blocked || atMax}
      title={atMax ? "You already have the most available in your cart" : undefined}
      onClick={actions.addToCart}
    >
      {busy ? (
        <Check size={18} aria-hidden="true" />
      ) : (
        <ShoppingBag size={18} aria-hidden="true" />
      )}
      {label}
    </button>
  );
}

export default PurchaseButtons;
