import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Bike, PackageX, Package } from "lucide-react";
import EmptyState from "../../Components/Ui/EmptyState";
import { ButtonLink } from "../../Components/Ui/Button";
import LoadError from "../../Components/skeleton/LoadError";
import SkeletonRegion from "../../Components/skeleton/SkeletonRegion";
import { Skeleton } from "../../Components/skeleton/Skeleton";
import { useOrderTracking } from "../../Components/delivery/useOrderTracking";
import { formatNaira } from "../cart/cartUtils";
import { itemCountOf, totalOf } from "../../data/deliveryStages";
import { BRAND_NAME } from "../../data/brand";
import type { DeliveryStage, TrackedOrder } from "../../types/delivery";
import "./orderStatus.css";

// What the page says for each stage. It follows the real stage, so it never claims
// "on the way" for a package that is still waiting to be packed.
const HEADLINES: Record<DeliveryStage, { subtitle: string; note: string }> = {
  ordered: {
    subtitle: "Payment received. We’re getting your package ready.",
    note: "Your payment is confirmed and your order is placed",
  },
  packing: {
    subtitle: "Your package is being packed.",
    note: "Your order is confirmed and being packed",
  },
  shipped: {
    subtitle: "Your package has shipped.",
    note: "Your order is confirmed and on its way to us",
  },
  in_transit: {
    subtitle: "Your package is on the way.",
    note: "Your order is confirmed and in transit",
  },
  delivered: {
    subtitle: "Your package has arrived.",
    note: "Your order has been delivered",
  },
};

const dateFormat = new Intl.DateTimeFormat("en-NG", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

function estimatedText(order: TrackedOrder): string {
  if (!order.estimatedDelivery) return "We’ll update you soon";
  const date = new Date(order.estimatedDelivery);
  return Number.isNaN(date.getTime()) ? "We’ll update you soon" : dateFormat.format(date);
}

/** /order-status/:orderId. The screen shown right after a payment is confirmed. */
function OrderStatus() {
  const { orderId = "" } = useParams();
  const { state, reload } = useOrderTracking(orderId, false);

  useEffect(() => {
    const previous = document.title;
    document.title = `Order status · ${BRAND_NAME}`;
    return () => {
      document.title = previous;
    };
  }, []);

  if (state.status === "loading") {
    return (
      <SkeletonRegion label="your order" className="order-status">
        <Skeleton height={130} radius="md" />
        <Skeleton height={80} radius="md" />
        <Skeleton height={220} radius="md" />
      </SkeletonRegion>
    );
  }
  if (state.status === "error") {
    return (
      <div className="order-status">
        <LoadError what="this order" onRetry={reload} />
      </div>
    );
  }
  if (state.status === "missing") {
    return (
      <div className="order-status">
        <EmptyState
          icon={PackageX}
          title="We couldn’t find that order"
          actions={<ButtonLink to="/account/orders">See my orders</ButtonLink>}
        >
          The order number may be wrong.
        </EmptyState>
      </div>
    );
  }

  const { order, snapshot } = state;
  const text = HEADLINES[snapshot.stage];
  const [first, ...rest] = order.items;
  const trackPath = `/account/orders/${encodeURIComponent(order.id)}`;

  return (
    <div className="order-status">
      <div className="order-status__art" aria-hidden="true">
        <Bike size={56} className="order-status__bike" />
      </div>

      <h1 className="order-status__title">Order Status</h1>
      <p className="order-status__subtitle" role="status">
        {text.subtitle}
      </p>

      {first && (
        <section className="order-status__item" aria-label="Your item">
          <span className="order-status__thumb" aria-hidden="true">
            <Package size={26} />
          </span>
          <div className="order-status__item-text">
            <span className="order-status__brand">{first.brand}</span>
            <span className="order-status__name">{first.name}</span>
            <span className="order-status__brand">
              Qty {first.quantity}
              {rest.length > 0 ? ` · +${rest.length} more ${rest.length === 1 ? "item" : "items"}` : ""}
            </span>
          </div>
          <span className="order-status__price">{formatNaira(first.unitPrice * first.quantity)}</span>
        </section>
      )}

      <section className="order-status__summary" aria-labelledby="order-status-summary">
        <h2 id="order-status-summary" className="order-status__summary-title">
          Order Summary
        </h2>
        <dl className="order-status__rows">
          <div>
            <dt>Order ID</dt>
            <dd>{order.id}</dd>
          </div>
          <div>
            <dt>Shipping Address</dt>
            <dd>{[order.address.lines[0], order.address.lines[2]].filter(Boolean).join(", ") || order.address.fullName}</dd>
          </div>
          <div>
            <dt>Tracking ID</dt>
            <dd>{order.trackingId}</dd>
          </div>
          <div>
            <dt>Estimated Delivery Date</dt>
            <dd>{estimatedText(order)}</dd>
          </div>
          <div>
            <dt>
              Total paid ({itemCountOf(order)} {itemCountOf(order) === 1 ? "item" : "items"})
            </dt>
            <dd>{formatNaira(totalOf(order))}</dd>
          </div>
          <div>
            <dt>Paid with</dt>
            <dd>
              {order.payment.brand}
              {order.payment.last4 ? ` •••• ${order.payment.last4}` : ""}
            </dd>
          </div>
        </dl>
      </section>

      <div className="order-status__actions">
        <ButtonLink to={trackPath} fullWidth>
          Track order
        </ButtonLink>
        <ButtonLink to={`${trackPath}/receipt`} variant="secondary" fullWidth>
          View receipt
        </ButtonLink>
      </div>
      <p className="order-status__note">{text.note}</p>
    </div>
  );
}

export default OrderStatus;
