import { PartyPopper } from "lucide-react";
import AddressBlock from "./AddressBlock";
import Barcode from "./Barcode";
import OrderItems from "./OrderItems";
import PriceBreakdown from "./PriceBreakdown";
import { formatDateTime } from "./formatTime";
import { totalOf } from "../../data/deliveryStages";
import { formatNaira } from "../search/format";
import type { TrackedOrder } from "../../types/delivery";
import "./receipt.css";

interface ReceiptProps {
  order: TrackedOrder;
  /** ISO time the order was placed and paid. */
  paidAt: string;
}

/** The receipt, drawn as a ticket: thank-you at the top, details in the middle, barcode at the bottom. */
function Receipt({ order, paidAt }: ReceiptProps) {
  return (
    <article className="receipt" aria-label={`Receipt for order ${order.id}`}>
      <header className="receipt__top">
        <span className="receipt__icon" aria-hidden="true">
          <PartyPopper size={28} />
        </span>
        <h2 className="receipt__thanks">Thank you!</h2>
        <p className="receipt__sub">Your order has been confirmed.</p>
      </header>

      <div className="receipt__perf" aria-hidden="true" />

      <div className="receipt__body">
        <dl className="receipt__facts">
          <div>
            <dt>Order ID</dt>
            <dd>{order.id}</dd>
          </div>
          <div className="receipt__facts-end">
            <dt>Amount</dt>
            <dd>{formatNaira(totalOf(order))}</dd>
          </div>
          <div>
            <dt>Date &amp; time</dt>
            <dd>{formatDateTime(paidAt)}</dd>
          </div>
          <div className="receipt__facts-end">
            <dt>Tracking ID</dt>
            <dd>{order.trackingId}</dd>
          </div>
        </dl>

        <div className="receipt__method">
          <span className="receipt__chip" aria-hidden="true" />
          <div>
            <p className="receipt__method-name">{order.payment.brand}</p>
            {order.payment.last4 && (
              <p className="receipt__method-digits">•••• {order.payment.last4}</p>
            )}
          </div>
        </div>

        <section aria-labelledby="receipt-summary">
          <h3 className="receipt__heading" id="receipt-summary">
            Order summary
          </h3>
          <OrderItems items={order.items} />
          <div className="receipt__prices">
            <PriceBreakdown order={order} />
          </div>
        </section>

        <section aria-labelledby="receipt-address">
          <h3 className="receipt__heading" id="receipt-address">
            Shipping address
          </h3>
          <AddressBlock address={order.address} />
        </section>
      </div>

      <div className="receipt__perf" aria-hidden="true" />

      <footer className="receipt__bottom">
        <Barcode value={order.id} />
      </footer>
    </article>
  );
}

export default Receipt;
