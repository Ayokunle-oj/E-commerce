import { useRef } from "react";
import type { PurchaseState } from "../../../data/variantUtils";
import StockStatus from "./StockStatus";
import QuantityStepper from "./QuantityStepper";
import InCartControl from "./InCartControl";
import PurchaseButtons from "./PurchaseButtons";
import type { PurchaseActions } from "./usePurchaseActions";
import "./purchasePanel.css";

interface PurchasePanelProps {
  purchase: PurchaseState;
  actions: PurchaseActions;
  canBuy: boolean;
  name: string;
}

// Stock, quantity and Add to cart, in that order. On phones the Add to cart button lives in the
// sticky bar at the bottom instead, so there is only ever one on screen.
function PurchasePanel({ purchase, actions, canBuy, name }: PurchasePanelProps) {
  const { inCartMode } = actions;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const canPickQuantity = canBuy && (!actions.ready || actions.purchasable);

  return (
    <div className="purchase-panel">
      <StockStatus purchase={purchase} canBuy={canBuy} />

      <div className="purchase-panel__quantity">
        <span className="purchase-panel__label">Quantity</span>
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
          <QuantityStepper
            value={actions.quantity}
            max={actions.maxQuantity}
            disabled={!canPickQuantity}
            onChange={actions.setQuantity}
          />
        )}
      </div>

      <div className="purchase-panel__actions">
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

export default PurchasePanel;
