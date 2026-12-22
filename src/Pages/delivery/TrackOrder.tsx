import { Suspense, useState } from "react";
import { useParams } from "react-router-dom";
import { CircleCheck, Info, PackageX, Receipt } from "lucide-react";
import PageHeader from "../profile/PageHeader";
import Badge from "../../Components/Ui/Badge";
import EmptyState from "../../Components/Ui/EmptyState";
import { ButtonLink } from "../../Components/Ui/Button";
import LoadError from "../../Components/skeleton/LoadError";
import SkeletonRegion from "../../Components/skeleton/SkeletonRegion";
import { Skeleton } from "../../Components/skeleton/Skeleton";
import { lazyWithRetry } from "../../Components/errorBoundary/lazyWithRetry";
import TrackProgress from "../../Components/delivery/TrackProgress";
import TrackingIds from "../../Components/delivery/TrackingIds";
import LiveTrackingNotice from "../../Components/delivery/LiveTrackingNotice";
import RiderCard from "../../Components/delivery/RiderCard";
import OrderItems from "../../Components/delivery/OrderItems";
import AddressBlock from "../../Components/delivery/AddressBlock";
import PriceBreakdown from "../../Components/delivery/PriceBreakdown";
import TripTimeline from "../../Components/delivery/TripTimeline";
import DeliveryConfirm from "../../Components/delivery/DeliveryConfirm";
import { useOrderTracking } from "../../Components/delivery/useOrderTracking";
import { awaitsConfirmation, describeStatus } from "../../data/deliveryStages";
import { getDemoCode } from "../../services/deliveryService";
import ReviewPrompt from "../../Components/reviews/ReviewPrompt";
import { recordDelivery } from "../../services/reviewService";
import { useAuth } from "../../auth/authContext";
import "./trackOrder.css";

// The map library is large, so it is only downloaded when the live map opens.
const TrackMap = lazyWithRetry(
  () => import("../../Components/delivery/TrackMap"),
);

/** /account/orders/:orderId. Progress, live map (last 10 minutes only), details, delivery code, history. */
function TrackOrder() {
  const { orderId = "" } = useParams();
  const { state, reload } = useOrderTracking(orderId);
  const backTo = "/account/orders";
  const userId = useAuth().user?.id ?? "guest";
  const [askReview, setAskReview] = useState(false);

  if (state.status === "loading") {
    return (
      <>
        <PageHeader title="Track order" backTo={backTo} />
        <SkeletonRegion label="your order" className="track-order">
          <Skeleton height={110} radius="md" />
          <Skeleton height={90} radius="md" />
          <Skeleton height={260} radius="md" />
        </SkeletonRegion>
      </>
    );
  }
  if (state.status === "error") {
    return (
      <>
        <PageHeader title="Track order" backTo={backTo} />
        <LoadError what="this order" onRetry={reload} />
      </>
    );
  }
  if (state.status === "missing") {
    return (
      <>
        <PageHeader title="Track order" backTo={backTo} />
        <EmptyState
          icon={PackageX}
          title="We couldn’t find that order"
          actions={<ButtonLink to={backTo}>Back to orders</ButtonLink>}
        >
          The order number may be wrong.
        </EmptyState>
      </>
    );
  }

  const { order, snapshot } = state;
  const status = describeStatus(snapshot);
  const withRider = snapshot.stage === "in_transit";
  const demoCode = getDemoCode(order.id);

  return (
    <>
      <PageHeader
        title={`Order ${order.id.replace("-", "\u2011")}`}
        backTo={backTo}
        actions={
          <ButtonLink
            to={`/account/orders/${order.id}/receipt`}
            variant="secondary"
            size="sm"
            icon={<Receipt size={16} aria-hidden="true" />}
          >
            Receipt
          </ButtonLink>
        }
      />
      <div className="track-order">
        <section className="track-order__card" aria-label="Order status">
          <Badge tone={status.tone}>{status.text}</Badge>
          <TrackProgress stage={snapshot.stage} />
        </section>

        <section
          className="track-order__card"
          aria-label="Tracking and order numbers"
        >
          <TrackingIds order={order} />
        </section>

        {/* The rider's position is only shown when they are close. Until then: a notice, no map. */}
        {snapshot.position ? (
          <Suspense fallback={<Skeleton height={320} radius="md" />}>
            <TrackMap
              route={order.route}
              pickup={order.pickup}
              dropoff={order.dropoff}
              position={snapshot.position}
            />
          </Suspense>
        ) : (
          snapshot.stage !== "delivered" && (
            <LiveTrackingNotice stage={snapshot.stage} />
          )
        )}

        {withRider && <RiderCard rider={order.rider} />}

        {awaitsConfirmation(snapshot) && (
          <DeliveryConfirm
            orderId={order.id}
            onConfirmed={() => {
              recordDelivery(order, userId);
              setAskReview(true);
              reload();
            }}
          />
        )}
        {snapshot.stage === "delivered" && snapshot.confirmed && (
          <p className="track-order__done">
            <CircleCheck size={18} aria-hidden="true" />
            Delivery confirmed. Thank you for shopping with us.
          </p>
        )}

        {askReview && (
          <ReviewPrompt
            orderId={order.id}
            userId={userId}
            onClose={() => setAskReview(false)}
          />
        )}

        <section
          className="track-order__card"
          aria-labelledby="order-details-title"
        >
          <h2 id="order-details-title" className="track-order__title">
            Order details
          </h2>
          <OrderItems items={order.items} />
          <div className="track-order__split">
            <div>
              <h3 className="track-order__subtitle">Delivering to</h3>
              <AddressBlock address={order.address} />
            </div>
            <div>
              <h3 className="track-order__subtitle">Shipping method</h3>
              <p className="track-order__text">{order.shippingMethod}</p>
            </div>
          </div>
          <PriceBreakdown order={order} />
        </section>

        <section
          className="track-order__card"
          aria-labelledby="trip-history-title"
        >
          <h2 id="trip-history-title" className="track-order__title">
            Trip history
          </h2>
          <TripTimeline order={order} snapshot={snapshot} />
        </section>

        {/* Remove this note when the page is connected to the real backend. */}
        <p className="account__sample">
          <Info size={16} aria-hidden="true" />
          <span>
            <strong>Demo rider.</strong> The movement on the map is simulated.
            {demoCode && snapshot.stage !== "ordered" && (
              <>
                {" "}
                Test code for this order: <strong>{demoCode}</strong>
              </>
            )}
          </span>
        </p>
      </div>
    </>
  );
}

export default TrackOrder;
