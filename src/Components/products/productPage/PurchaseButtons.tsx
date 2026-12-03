import type { RefObject } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import type { PurchaseState } from "../../../data/variantUtils";
import type { PurchaseActions } from "./usePurchaseActions";

interface PurchaseButtonsProps {
  purchase: PurchaseState;
  actions: PurchaseActions;
  canBuy: boolean;
  buttonRef?: RefObject<HTMLButtonElement | null>;
}

// The one main button on the product page. Used by the panel (tablet, desktop) and the sticky bar
// (phones). It is the same button all the way through, so keyboard focus stays on it:
//   options not chosen yet  ->  Select an option
//   everything chosen       ->  Add to cart
//   in the cart             ->  Go to cart (the quantity stepper is shown beside or above it)
function PurchaseButtons({
  purchase,
  actions,
  canBuy,
  buttonRef,
}: PurchaseButtonsProps) {
  const navigate = useNavigate();
  const { ready, purchasable, inCartMode } = actions;

  // Before the options are chosen the button stays pressable: pressing shows what is missing
  const blocked = !canBuy || (ready && !purchasable && !inCartMode);

  let label = "Add to cart";
  if (!canBuy) label = "Unavailable";
  else if (inCartMode) label = "Go to cart";
  else if (!ready) label = "Select an option";
  else if (!purchasable) {
    label = purchase.status === "unavailable" ? "Unavailable" : "Out of stock";
  }

  return (
    <button
      type="button"
      ref={buttonRef}
      className="purchase-buttons__add"
      disabled={blocked}
      onClick={() => (inCartMode ? navigate("/cart") : actions.addToCart())}
    >
      <ShoppingBag size={18} aria-hidden="true" />
      {label}
    </button>
  );
}

export default PurchaseButtons;
