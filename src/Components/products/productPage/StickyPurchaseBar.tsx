import { useEffect, useRef } from "react";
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
  const { inCartMode } = actions;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // The bar is fixed to the screen, so leave room under the footer for it.
  // On tablet and desktop the bar is hidden, its height is 0 and no room is added.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const makeRoom = () => {
      document.body.style.paddingBottom = `${bar.offsetHeight}px`;
    };
    makeRoom();
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(makeRoom);
    observer?.observe(bar);
    return () => {
      observer?.disconnect();
      document.body.style.paddingBottom = "";
    };
  }, []);

  return (
    <div className="sticky-purchase" ref={barRef}>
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
