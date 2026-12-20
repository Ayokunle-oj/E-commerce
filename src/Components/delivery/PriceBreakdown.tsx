import { subtotalOf, totalOf } from "../../data/deliveryStages";
import { formatNaira } from "../search/format";
import type { TrackedOrder } from "../../types/delivery";
import "./priceBreakdown.css";

/** Subtotal, discount (only if there was one), shipping fee and total. */
function PriceBreakdown({ order }: { order: TrackedOrder }) {
  return (
    <dl className="price-breakdown">
      <div>
        <dt>Subtotal</dt>
        <dd>{formatNaira(subtotalOf(order))}</dd>
      </div>
      {order.discount > 0 && (
        <div>
          <dt>
            Discount{order.discountLabel ? ` (${order.discountLabel})` : ""}
          </dt>
          <dd className="price-breakdown__discount">
            −{formatNaira(order.discount)}
          </dd>
        </div>
      )}
      <div>
        <dt>Shipping fee</dt>
        <dd>
          {order.shippingFee === 0 ? "Free" : formatNaira(order.shippingFee)}
        </dd>
      </div>
      <div className="price-breakdown__total">
        <dt>Total</dt>
        <dd>{formatNaira(totalOf(order))}</dd>
      </div>
    </dl>
  );
}

export default PriceBreakdown;
