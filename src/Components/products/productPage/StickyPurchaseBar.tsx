import { useRef } from "react";
import { Link } from "react-router-dom";
import type { PurchaseState } from "../../../data/variantUtils";
import { formatNaira } from "../../../Pages/cart/cartUtils";
import PurchaseButtons from "./PurchaseButtons";
import InCartControl from "./InCartControl";
import type { PurchaseActions } from "./usePurchaseActions";
import "./stickyPurchaseBar.css";

interface StickyPurchaseBarProps {
  purchase: PurchaseState;
  actions: PurchaseActions;
  canBuy: boolean;
  name: string;
}

// Phones only: the price and the Add to cart button, always within reach
function StickyPurchaseBar({ purchase, actions, canBuy, name }: StickyPurchaseBarProps) {
  const isRange = purchase.priceMax > purchase.price;
  const { feedback, inCartMode } = actions;
  const buttonRef = useRef<HTMLButtonElement>(null);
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
      {inCartMode ? (
        <InCartControl
          quantity={actions.inCart}
          max={purchase.stock}
          name={name}
          onChange={actions.setInCart}
          onRemove={() => {
            actions.removeFromCart();
            buttonRef.current?.focus();
          }}
        />
      ) : (
        <div className="sticky-purchase__price">
          {isRange && <span className="sticky-purchase__from">From</span>}
          <span className="sticky-purchase__amount">{formatNaira(purchase.price)}</span>
        </div>
      )}
      <div className="sticky-purchase__actions">
        <PurchaseButtons
          purchase={purchase}
          actions={actions}
          canBuy={canBuy}
          buttonRef={buttonRef}
        />
      </div>
    </div>
  );
}

export default StickyPurchaseBar;
