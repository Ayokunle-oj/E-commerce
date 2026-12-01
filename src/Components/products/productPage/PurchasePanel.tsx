import type { RefObject } from "react";
import { Link } from "react-router-dom";
import type { PurchaseState } from "../../../data/variantUtils";
import StockStatus from "./StockStatus";
import QuantityStepper from "./QuantityStepper";
import PurchaseButtons from "./PurchaseButtons";
import type { PurchaseActions } from "./usePurchaseActions";
import "./purchasePanel.css";

interface PurchasePanelProps {
  purchase: PurchaseState;
  actions: PurchaseActions;
  canBuy: boolean;
  actionsRef: RefObject<HTMLDivElement | null>;
}

// Stock, quantity, Add to cart and Buy now, in that order
function PurchasePanel({ purchase, actions, canBuy, actionsRef }: PurchasePanelProps) {
  const { feedback, inCart } = actions;
  const canPickQuantity = canBuy && (!actions.ready || actions.purchasable);

  return (
    <div className="purchase-panel">
      <StockStatus purchase={purchase} canBuy={canBuy} />

      <div className="purchase-panel__quantity">
        <span className="purchase-panel__label">Quantity</span>
        <QuantityStepper
          value={actions.quantity}
          max={actions.maxQuantity}
          disabled={!canPickQuantity}
          onChange={actions.setQuantity}
        />
        {inCart > 0 && (
          <span className="purchase-panel__in-cart">{inCart} in your cart</span>
        )}
      </div>

      <div className="purchase-panel__actions" ref={actionsRef}>
        <PurchaseButtons purchase={purchase} actions={actions} canBuy={canBuy} />
      </div>

      <p
        className={`purchase-panel__feedback${feedback ? ` purchase-panel__feedback--${feedback.kind}` : ""}`}
        role="status"
        aria-live="polite"
      >
        {feedback && (
          <>
            {feedback.text}{" "}
            <Link className="purchase-panel__link" to="/cart">
              View cart
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

export default PurchasePanel;
