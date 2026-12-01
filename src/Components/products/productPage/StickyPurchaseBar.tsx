import { Link } from "react-router-dom";
import type { PurchaseState } from "../../../data/variantUtils";
import { formatNaira } from "../../../Pages/cart/cartUtils";
import PurchaseButtons from "./PurchaseButtons";
import type { PurchaseActions } from "./usePurchaseActions";
import "./stickyPurchaseBar.css";

interface StickyPurchaseBarProps {
  purchase: PurchaseState;
  actions: PurchaseActions;
  canBuy: boolean;
}

// Phones only: the price and the Add to cart button, always within reach
function StickyPurchaseBar({ purchase, actions, canBuy }: StickyPurchaseBarProps) {
  const isRange = purchase.priceMax > purchase.price;
  const { feedback } = actions;
  return (
    <div className="sticky-purchase">
      <p
        className={`sticky-purchase__feedback${feedback ? "" : " sticky-purchase__feedback--empty"}`}
        role="status"
        aria-live="polite"
      >
        {feedback && (
          <>
            {feedback.text}{" "}
            <Link className="sticky-purchase__link" to="/cart">
              View cart
            </Link>
          </>
        )}
      </p>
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
