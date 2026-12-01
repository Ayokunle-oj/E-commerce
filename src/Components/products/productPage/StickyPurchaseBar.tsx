import type { PurchaseState } from "../../../data/variantUtils";
import { formatNaira } from "../../../Pages/cart/cartUtils";
import PurchaseButtons from "./PurchaseButtons";
import type { PurchaseActions } from "./usePurchaseActions";
import "./stickyPurchaseBar.css";

interface StickyPurchaseBarProps {
  purchase: PurchaseState;
  actions: PurchaseActions;
  canBuy: boolean;
  hidden: boolean; // true while the buttons in the page are on screen
}

// Phones only: price and the two buttons stay within reach while scrolling
function StickyPurchaseBar({ purchase, actions, canBuy, hidden }: StickyPurchaseBarProps) {
  const isRange = purchase.priceMax > purchase.price;
  return (
    <div
      className={`sticky-purchase${hidden ? " sticky-purchase--hidden" : ""}`}
      inert={hidden} // off screen AND out of the tab order
    >
      <div className="sticky-purchase__price">
        {isRange && <span className="sticky-purchase__from">From</span>}
        <span className="sticky-purchase__amount">{formatNaira(purchase.price)}</span>
      </div>
      <div className="sticky-purchase__actions">
        <PurchaseButtons purchase={purchase} actions={actions} canBuy={canBuy} />
      </div>
    </div>
  );
}

export default StickyPurchaseBar;
